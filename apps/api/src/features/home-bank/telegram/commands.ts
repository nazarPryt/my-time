import type { BankTransactionKind } from '@my-time/contracts'
import { logger } from '@shared/logger'
import { format } from 'date-fns'
import {
	type Bot,
	type Context,
	InlineKeyboardBuilder,
} from 'node-telegram-bot-api'
import { TELEGRAM_COMMANDS, TELEGRAM_DRAFT_ACTIONS } from '../constants'
import { parseMoneyCommand } from '../lib/parse-money-command'
import {
	bankAccountsService,
	bankCategoriesService,
	bankTelegramService,
	bankTransactionsService,
} from '../service'
import {
	claimDraft,
	finishDraft,
	type MoneyCommand,
	releaseDraft,
	saveDraft,
	type TransactionDraft,
} from './drafts'
import {
	BUTTONS,
	formatBalances,
	formatDraft,
	formatProblem,
	formatSaved,
	MESSAGES,
} from './messages'

// Logs carry ids and outcomes only, never amounts, names or message text.

type LoggedCommand = MoneyCommand | 'balance'
type CommandResult = 'saved' | 'cancelled' | 'invalid' | 'shown'

const KIND_BY_COMMAND: Record<MoneyCommand, BankTransactionKind> = {
	in: 'income',
	out: 'expense',
}

const REJECTED_TEXT = {
	'not-linked': MESSAGES.notLinked,
	'flag-off': MESSAGES.flagOff,
} as const

function logHandled(
	userId: string,
	command: LoggedCommand,
	result: CommandResult,
) {
	logger.info({ userId, command, result }, 'telegram bank command handled')
}

/** The linked user with the flag on, or the text that tells the chat why not. */
async function findUser(
	chatId: string,
): Promise<{ userId: string } | { rejected: string }> {
	const found = await bankTelegramService.findChatUser(chatId)
	if (found.status === 'ok') return { userId: found.userId }
	logger.warn(
		{ chatId, reason: found.status },
		'telegram bank command rejected',
	)
	return { rejected: REJECTED_TEXT[found.status] }
}

async function handleStart(ctx: Context) {
	const chatId = ctx.chatId
	if (!chatId) return
	const token = typeof ctx.match === 'string' ? ctx.match.trim() : ''

	// A bare /start also comes after clearing the chat or unblocking the bot.
	if (!token) {
		const found = await bankTelegramService.findChatUser(String(chatId))
		const intro =
			found.status === 'not-linked'
				? MESSAGES.notLinked
				: MESSAGES.alreadyLinked
		await ctx.reply(`${intro}\n\n${MESSAGES.help}`)
		return
	}

	const result = await bankTelegramService.linkChat(token, String(chatId))
	if (result.status === 'linked') await ctx.reply(MESSAGES.linked)
	if (result.status === 'already-linked')
		await ctx.reply(MESSAGES.alreadyLinked)
	if (result.status === 'expired') await ctx.reply(MESSAGES.linkExpired)
}

async function handleMoneyCommand(ctx: Context, command: MoneyCommand) {
	const chatId = ctx.chatId
	const message = ctx.message
	if (!chatId || !message) return
	const user = await findUser(String(chatId))
	if ('rejected' in user) {
		await ctx.reply(user.rejected)
		return
	}
	const { userId } = user

	const kind = KIND_BY_COMMAND[command]
	const [accounts, allCategories] = await Promise.all([
		bankAccountsService.list(userId),
		bankCategoriesService.list(userId),
	])
	if (accounts.length === 0) {
		logHandled(userId, command, 'invalid')
		await ctx.reply(MESSAGES.noAccounts)
		return
	}

	const categories = allCategories.filter((c) => c.kind === kind)
	const args = typeof ctx.match === 'string' ? ctx.match : ''
	const parsed = parseMoneyCommand(args, categories, accounts)
	if (!parsed.ok) {
		logHandled(userId, command, 'invalid')
		await ctx.reply(
			formatProblem(parsed.problem, command, categories, accounts),
		)
		return
	}

	const account = accounts.find((a) => a.id === parsed.accountId)
	const category = categories.find((c) => c.id === parsed.categoryId)
	if (!account || !category) return
	// The API container's TZ decides "today", like the time tracker's day boundaries.
	const occurredOn = format(new Date(), 'yyyy-MM-dd')
	const draftId = saveDraft({
		userId,
		chatId: String(chatId),
		command,
		input: {
			kind,
			amountMinor: parsed.amountMinor,
			accountId: account.id,
			categoryId: category.id,
			occurredOn,
		},
		// Message ids are per chat, so the chat id keeps them unique per user.
		telegramMessageId: `${chatId}:${message.message_id}`,
	})

	await ctx.reply(
		formatDraft(kind, parsed.amountMinor, account, category, occurredOn),
		{
			reply_markup: new InlineKeyboardBuilder()
				.text(BUTTONS.save, `${TELEGRAM_DRAFT_ACTIONS.save}:${draftId}`)
				.text(BUTTONS.cancel, `${TELEGRAM_DRAFT_ACTIONS.cancel}:${draftId}`)
				.build(),
		},
	)
}

async function handleBalance(ctx: Context) {
	const chatId = ctx.chatId
	if (!chatId) return
	const user = await findUser(String(chatId))
	if ('rejected' in user) {
		await ctx.reply(user.rejected)
		return
	}

	const accounts = await bankAccountsService.list(user.userId)
	logHandled(user.userId, 'balance', 'shown')
	await ctx.reply(
		accounts.length > 0 ? formatBalances(accounts) : MESSAGES.noAccounts,
	)
}

/** Saves the draft, or says why not; returns the text that replaces the draft message. */
async function confirmDraft(
	draft: TransactionDraft,
	draftLine: string,
): Promise<string> {
	const user = await findUser(draft.chatId)
	if ('rejected' in user) return user.rejected
	// The chat was connected to another account while the draft waited.
	if (user.userId !== draft.userId) return MESSAGES.draftExpired

	const result = await bankTransactionsService.createFromTelegram(
		draft.userId,
		draft.input,
		draft.telegramMessageId,
	)
	if (result.status === 'duplicate') return MESSAGES.alreadySaved
	if (result.status !== 'saved') {
		logHandled(draft.userId, draft.command, 'invalid')
		return MESSAGES.invalidReference
	}

	logHandled(draft.userId, draft.command, 'saved')
	const accounts = await bankAccountsService.list(draft.userId)
	const account = accounts.find((a) => a.id === draft.input.accountId)
	return account ? formatSaved(draftLine, account) : `✅ Saved\n${draftLine}`
}

/** The text that replaces the draft message once the tap is handled. */
async function resolveTap(
	action: string,
	draft: TransactionDraft,
	draftLine: string,
) {
	if (action === TELEGRAM_DRAFT_ACTIONS.cancel) {
		logHandled(draft.userId, draft.command, 'cancelled')
		return MESSAGES.cancelled
	}
	return confirmDraft(draft, draftLine)
}

async function handleDraftButton(ctx: Context) {
	const query = ctx.callbackQuery
	const message = query?.message
	const chatId = ctx.chatId
	const [action = '', draftId = ''] = (query?.data ?? '').split(':')
	const known = Object.values<string>(TELEGRAM_DRAFT_ACTIONS).includes(action)
	// Every tap gets an answer, or Telegram keeps a spinner on the button.
	if (!message || !chatId || !known) {
		await ctx.answerCallbackQuery()
		return
	}

	const edit = (text: string) =>
		ctx.api.editMessageText({
			chat_id: chatId,
			message_id: message.message_id,
			text,
		})

	const claim = claimDraft(draftId, String(chatId))
	if (claim.status === 'busy') {
		await ctx.answerCallbackQuery({ text: MESSAGES.saving })
		return
	}
	// A double tap: the first one already replaced the message, so leave it.
	if (claim.status === 'finished') {
		await ctx.answerCallbackQuery()
		return
	}
	if (claim.status === 'missing') {
		await ctx.answerCallbackQuery({ text: MESSAGES.draftExpired })
		await edit(MESSAGES.draftExpired)
		return
	}

	const draftLine = 'text' in message ? (message.text ?? '') : ''
	const text = await resolveTap(action, claim.draft, draftLine).catch(
		(error: unknown) => {
			// Nothing was decided: the buttons work again.
			releaseDraft(draftId)
			throw error
		},
	)
	finishDraft(draftId)
	await ctx.answerCallbackQuery()
	await edit(text)
}

export function registerHomeBankCommands(bot: Bot): void {
	bot.command(TELEGRAM_COMMANDS.start, handleStart)
	bot.command(TELEGRAM_COMMANDS.in, (ctx) => handleMoneyCommand(ctx, 'in'))
	bot.command(TELEGRAM_COMMANDS.out, (ctx) => handleMoneyCommand(ctx, 'out'))
	bot.command(TELEGRAM_COMMANDS.balance, handleBalance)
	bot.command(TELEGRAM_COMMANDS.help, (ctx) => ctx.reply(MESSAGES.help))
	bot.on('callback_query', handleDraftButton)
	bot.on('message', (ctx) => ctx.reply(MESSAGES.help))
}
