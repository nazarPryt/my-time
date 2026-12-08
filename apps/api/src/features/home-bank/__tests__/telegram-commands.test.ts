import { afterEach, beforeAll, describe, expect, it, mock } from 'bun:test'
import { db } from '@db'
import { users } from '@db/schema'
import { DEFAULT_TIME_ZONE } from '@my-time/contracts'
import { dateKey } from '@shared/time-zone'
import { addMinutes } from 'date-fns'
import { eq } from 'drizzle-orm'
import type { Bot, Context } from 'node-telegram-bot-api'
import { cleanDatabase, runMigrations } from '@/test/setup'
import { bankTelegramLinksRepository } from '../repository'
import { bankTransactionsService } from '../service'
import { registerHomeBankCommands } from '../telegram/commands'
import { MESSAGES } from '../telegram/messages'
import { flags, registerUser, resetFlags, seedAccount } from './fixtures'

type Handler = (ctx: Context) => Promise<unknown>

const CHAT_ID = 4242
const commands = new Map<string, Handler>()
const events = new Map<string, Handler>()
registerHomeBankCommands({
	command: (name: string, handler: Handler) => commands.set(name, handler),
	on: (kind: string, handler: Handler) => events.set(kind, handler),
} as unknown as Bot)

let nextMessageId = 1

/** A fake update: what the handler replied, and how it edited the message with the buttons. */
function fakeContext(fields: { match?: string; callbackData?: string }) {
	const reply = mock(async (_text: string, _other?: unknown) => ({}))
	const editMessageText = mock(async (_params: { text: string }) => ({}))
	const answerCallbackQuery = mock(async () => true)
	const message = { message_id: nextMessageId++, text: 'draft line' }
	const ctx = {
		chatId: CHAT_ID,
		match: fields.match,
		message: fields.callbackData ? undefined : message,
		callbackQuery: fields.callbackData
			? { data: fields.callbackData, message }
			: undefined,
		reply,
		answerCallbackQuery,
		api: { editMessageText },
	}
	return {
		ctx: ctx as unknown as Context,
		reply,
		editMessageText,
		answerCallbackQuery,
	}
}

async function run(command: string, match = '') {
	const fake = fakeContext({ match })
	await commands.get(command)?.(fake.ctx)
	return fake
}

async function tap(callbackData: string) {
	const fake = fakeContext({ callbackData })
	await events.get('callback_query')?.(fake.ctx)
	return fake
}

/** The `callback_data` of the draft's ✅ or ❌ button. */
function buttonData(
	reply: ReturnType<typeof fakeContext>['reply'],
	index: 0 | 1,
) {
	const markup = reply.mock.calls[0]?.[1] as {
		reply_markup: { inline_keyboard: { callback_data: string }[][] }
	}
	return markup.reply_markup.inline_keyboard[0]?.[index]?.callback_data ?? ''
}

async function linkedUser(email: string) {
	const user = await registerUser(email)
	await seedAccount(user.userId, {
		name: 'Main card',
		openingBalanceMinor: 10_000,
	})
	await bankTelegramLinksRepository.setLinkToken(
		user.userId,
		'token',
		addMinutes(new Date(), 1),
	)
	await run('start', 'token')
	return user
}

async function listThisMonth(userId: string, timeZone = DEFAULT_TIME_ZONE) {
	return bankTransactionsService.listMonth(
		userId,
		dateKey(new Date(), timeZone).slice(0, 7),
	)
}

beforeAll(async () => {
	await runMigrations()
	await cleanDatabase()
})

afterEach(async () => {
	resetFlags()
	await cleanDatabase()
})

describe('Home Bank bot', () => {
	it('links the chat with the deep-link token', async () => {
		const user = await registerUser('bank-bot-link@example.com')
		await bankTelegramLinksRepository.setLinkToken(
			user.userId,
			'token',
			addMinutes(new Date(), 1),
		)

		const { reply } = await run('start', 'token')

		expect(reply).toHaveBeenCalledWith(MESSAGES.linked)
		expect(
			await bankTelegramLinksRepository.findByChatId(String(CHAT_ID)),
		).toMatchObject({ userId: user.userId })
	})

	it('saves an expense only after ✅, with source telegram', async () => {
		const user = await linkedUser('bank-bot-save@example.com')

		const draft = await run('out', '12.50 groceries')
		expect(await listThisMonth(user.userId)).toEqual([])

		const saved = await tap(buttonData(draft.reply, 0))

		expect(await listThisMonth(user.userId)).toMatchObject([
			{ kind: 'expense', amountMinor: 1250, source: 'telegram' },
		])
		expect(saved.editMessageText.mock.calls[0]?.[0].text).toContain(
			'Main card balance: 87.50 EUR',
		)
	})

	it('dates an entry by today in the account timezone', async () => {
		const timeZone = 'Pacific/Kiritimati'
		const user = await registerUser('bank-bot-time-zone@example.com')
		await db.update(users).set({ timeZone }).where(eq(users.id, user.userId))
		await seedAccount(user.userId, { name: 'Main card' })
		await bankTelegramLinksRepository.setLinkToken(
			user.userId,
			'token',
			addMinutes(new Date(), 1),
		)
		await run('start', 'token')

		const draft = await run('out', '3 groceries')
		await tap(buttonData(draft.reply, 0))

		expect(await listThisMonth(user.userId, timeZone)).toMatchObject([
			{ occurredOn: dateKey(new Date(), timeZone) },
		])
	})

	it('saves nothing after ❌, and a later ✅ changes nothing', async () => {
		const user = await linkedUser('bank-bot-cancel@example.com')
		const draft = await run('in', '100 salary')

		const cancelled = await tap(buttonData(draft.reply, 1))
		const again = await tap(buttonData(draft.reply, 0))

		expect(cancelled.editMessageText.mock.calls[0]?.[0].text).toBe(
			MESSAGES.cancelled,
		)
		expect(again.answerCallbackQuery).toHaveBeenCalled()
		expect(again.editMessageText).not.toHaveBeenCalled()
		expect(await listThisMonth(user.userId)).toEqual([])
	})

	it('saves a double-tapped ✅ once and keeps the Saved message', async () => {
		const user = await linkedUser('bank-bot-double@example.com')
		const draft = await run('out', '5 groceries')
		const save = buttonData(draft.reply, 0)

		const [first, second] = await Promise.all([tap(save), tap(save)])
		const third = await tap(save)

		expect(await listThisMonth(user.userId)).toHaveLength(1)
		expect(first.editMessageText.mock.calls[0]?.[0].text).toStartWith(
			'✅ Saved',
		)
		expect(second.answerCallbackQuery).toHaveBeenCalledWith({
			text: MESSAGES.saving,
		})
		for (const later of [second, third])
			expect(later.editMessageText).not.toHaveBeenCalled()
	})

	it('drops the draft with a reason when the flag went off before ✅', async () => {
		const user = await linkedUser('bank-bot-flag-draft@example.com')
		const draft = await run('out', '5 groceries')
		flags.reset()

		const saved = await tap(buttonData(draft.reply, 0))

		expect(saved.editMessageText.mock.calls[0]?.[0].text).toBe(MESSAGES.flagOff)
		expect(await listThisMonth(user.userId)).toEqual([])
	})

	it('answers a button it does not know without touching the message', async () => {
		const unknown = await tap('delete:whatever')
		expect(unknown.answerCallbackQuery).toHaveBeenCalled()
		expect(unknown.editMessageText).not.toHaveBeenCalled()
	})

	it('tells a connected chat it is connected on a bare /start', async () => {
		await linkedUser('bank-bot-restart@example.com')
		const { reply } = await run('start')
		expect(reply.mock.calls[0]?.[0]).toStartWith(MESSAGES.alreadyLinked)
	})

	it('explains a command it cannot read', async () => {
		await linkedUser('bank-bot-invalid@example.com')
		const { reply } = await run('out', '12 spaceships')
		expect(reply.mock.calls[0]?.[0]).toStartWith('Unknown category.')
	})

	it('shows balances', async () => {
		await linkedUser('bank-bot-balance@example.com')
		const { reply } = await run('balance')
		expect(reply.mock.calls[0]?.[0]).toBe('Balances:\nMain card: 100.00 EUR')
	})

	it('refuses an unlinked chat and a user whose flag is off', async () => {
		const unlinked = await run('balance')
		expect(unlinked.reply).toHaveBeenCalledWith(MESSAGES.notLinked)

		await linkedUser('bank-bot-flag@example.com')
		flags.reset()
		const flagOff = await run('balance')
		expect(flagOff.reply).toHaveBeenCalledWith(MESSAGES.flagOff)
	})
})
