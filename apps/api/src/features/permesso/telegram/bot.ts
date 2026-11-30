import { API_PREFIX, PERMESSO_ROUTES } from '@my-time/contracts'
import { API_CONFIG } from '@shared/api-config'
import { logger } from '@shared/logger'
import {
	configureTelegramTransport,
	type TelegramWebhookHandler,
} from '@shared/telegram'
import { Bot } from 'node-telegram-bot-api'
import { TELEGRAM_BOT_NAME } from '../constants'
import type { PermessoCheckResult } from '../types'
import { registerTelegramCommands } from './commands'
import {
	deliverTelegramCheckResult,
	deliverTelegramUnsubscribedNotice,
} from './notifications'

let bot: Bot | undefined
let botUsername: string | undefined
let webhookHandler: TelegramWebhookHandler | undefined

async function authenticateTelegramBot(
	client: Bot,
): Promise<string | undefined> {
	try {
		const me = await client.api.getMe()
		return me.username
	} catch (error) {
		logger.error(
			{ err: error },
			'failed to authenticate Telegram bot — check PERMESSO_TELEGRAM_BOT_TOKEN',
		)
		return undefined
	}
}

// Await before serving requests: deep links require the authenticated username.
export async function startTelegramBot() {
	bot = new Bot(API_CONFIG.PERMESSO_TELEGRAM_BOT_TOKEN)
	botUsername = await authenticateTelegramBot(bot)
	if (!botUsername) {
		bot = undefined
		return
	}
	registerTelegramCommands(bot)
	const transport = await configureTelegramTransport(bot, {
		botName: TELEGRAM_BOT_NAME,
		webhookPath: `${API_PREFIX}${PERMESSO_ROUTES.prefix}${PERMESSO_ROUTES.telegramWebhook}`,
		webhookSecret: API_CONFIG.PERMESSO_TELEGRAM_WEBHOOK_SECRET,
	})
	if (transport.mode === 'disabled') {
		bot = undefined
		webhookHandler = undefined
		return
	}
	webhookHandler = transport.mode === 'webhook' ? transport.handler : undefined
}

export function buildTelegramDeepLink(linkToken: string): string | null {
	if (!bot || !botUsername) return null
	return `https://t.me/${botUsername}?start=${linkToken}`
}

export async function sendTelegramCheckResult(
	userId: string,
	chatId: string,
	result: PermessoCheckResult,
): Promise<void> {
	if (!bot) return
	await deliverTelegramCheckResult(bot, userId, chatId, result)
}

export async function sendTelegramUnsubscribedNotice(
	chatId: string,
): Promise<void> {
	if (!bot) return
	await deliverTelegramUnsubscribedNotice(bot, chatId)
}

export async function handleTelegramWebhook(
	request: Request,
): Promise<Response> {
	if (!webhookHandler) {
		return new Response('Telegram webhook not configured', { status: 503 })
	}
	return webhookHandler(request)
}
