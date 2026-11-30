import { afterEach, describe, expect, it, mock } from 'bun:test'
import type { Bot } from 'node-telegram-bot-api'
import type { TelegramTransportOptions } from '../types'

const { API_CONFIG: REAL_API_CONFIG } = await import('@shared/api-config')
const config = { ...REAL_API_CONFIG }
mock.module('@shared/api-config', () => ({ API_CONFIG: config }))

const webhookHandler = async () => new Response()
mock.module('node-telegram-bot-api', () => ({
	webhookCallback: mock(() => webhookHandler),
}))

const { configureTelegramTransport } = await import('../transport')

const WEBHOOK_PATH = '/api/v1/test/telegram/webhook'
const WEBHOOK_URL = new URL(WEBHOOK_PATH, config.API_URL).toString()
const OPTIONS: TelegramTransportOptions = {
	botName: 'test',
	webhookPath: WEBHOOK_PATH,
	webhookSecret: 'test-secret',
}

function fakeBot(reportedWebhookUrl = WEBHOOK_URL) {
	return {
		startPolling: mock(() => Promise.resolve()),
		api: {
			setWebhook: mock(async () => true),
			getWebhookInfo: mock(async () => ({ url: reportedWebhookUrl })),
		},
	}
}

function configure(bot: ReturnType<typeof fakeBot>, options = OPTIONS) {
	return configureTelegramTransport(bot as unknown as Bot, options)
}

afterEach(() => {
	config.NODE_ENV = REAL_API_CONFIG.NODE_ENV
})

describe('configureTelegramTransport', () => {
	it('polls outside production', async () => {
		config.NODE_ENV = 'development'
		const bot = fakeBot()

		const transport = await configure(bot)

		expect(transport).toEqual({ mode: 'polling' })
		expect(bot.startPolling).toHaveBeenCalledTimes(1)
		expect(bot.api.setWebhook).not.toHaveBeenCalled()
	})

	it('registers the webhook at API_URL + path in production', async () => {
		config.NODE_ENV = 'production'
		const bot = fakeBot()

		const transport = await configure(bot)

		expect(transport).toEqual({ mode: 'webhook', handler: webhookHandler })
		expect(bot.api.setWebhook).toHaveBeenCalledWith({
			url: WEBHOOK_URL,
			secret_token: OPTIONS.webhookSecret,
		})
		expect(bot.startPolling).not.toHaveBeenCalled()
	})

	it('disables the bot in production without a webhook secret', async () => {
		config.NODE_ENV = 'production'
		const bot = fakeBot()

		const transport = await configure(bot, {
			...OPTIONS,
			webhookSecret: undefined,
		})

		expect(transport).toEqual({ mode: 'disabled' })
		expect(bot.api.setWebhook).not.toHaveBeenCalled()
	})

	it('disables the bot when Telegram reports a different webhook URL', async () => {
		config.NODE_ENV = 'production'
		const bot = fakeBot('https://elsewhere.example.com/hook')

		expect(await configure(bot)).toEqual({ mode: 'disabled' })
	})

	it('disables the bot when registering the webhook fails', async () => {
		config.NODE_ENV = 'production'
		const bot = fakeBot()
		bot.api.setWebhook.mockImplementation(async () => {
			throw new Error('Telegram is down')
		})

		expect(await configure(bot)).toEqual({ mode: 'disabled' })
	})
})
