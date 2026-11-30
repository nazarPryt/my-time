import { API_CONFIG } from '@shared/api-config'
import { logger } from '@shared/logger'
import { type Bot, webhookCallback } from 'node-telegram-bot-api'
import type { TelegramTransport, TelegramTransportOptions } from './types'

// A failure disables only this bot, never the whole API.
export async function configureTelegramTransport(
	bot: Bot,
	options: TelegramTransportOptions,
): Promise<TelegramTransport> {
	if (API_CONFIG.NODE_ENV !== 'production') return startPolling(bot, options)
	return registerWebhook(bot, options)
}

function startPolling(
	bot: Bot,
	{ botName }: TelegramTransportOptions,
): TelegramTransport {
	bot.startPolling().catch((error) => {
		logger.error(
			{ bot: botName, err: error },
			'Telegram bot polling stopped unexpectedly',
		)
	})
	logger.info(
		{ bot: botName, nodeEnv: API_CONFIG.NODE_ENV },
		'Telegram bot is polling for updates',
	)
	return { mode: 'polling' }
}

async function registerWebhook(
	bot: Bot,
	{ botName, webhookPath, webhookSecret }: TelegramTransportOptions,
): Promise<TelegramTransport> {
	if (!webhookSecret) {
		logger.error(
			{ bot: botName },
			'Telegram webhook secret is not set in production — bot disabled',
		)
		return { mode: 'disabled' }
	}

	const webhookUrl = new URL(webhookPath, API_CONFIG.API_URL).toString()

	try {
		const handler = webhookCallback(bot, { secretToken: webhookSecret })
		await bot.api.setWebhook({ url: webhookUrl, secret_token: webhookSecret })

		const info = await bot.api.getWebhookInfo()
		if (info.url !== webhookUrl) {
			logger.error(
				{ bot: botName, reportedUrl: info.url, expectedUrl: webhookUrl },
				'Telegram reports an unexpected webhook URL — bot disabled',
			)
			return { mode: 'disabled' }
		}

		logger.info({ bot: botName, webhookUrl }, 'Telegram bot registered webhook')
		return { mode: 'webhook', handler }
	} catch (error) {
		logger.error(
			{ bot: botName, err: error },
			'failed to register Telegram webhook — bot disabled',
		)
		return { mode: 'disabled' }
	}
}
