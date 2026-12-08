export type TelegramWebhookHandler = (request: Request) => Promise<Response>

export type TelegramTransportOptions = {
	botName: string
	webhookPath: string
	webhookSecret: string | undefined
}

export type TelegramTransport =
	| { mode: 'webhook'; handler: TelegramWebhookHandler }
	| { mode: 'polling' }
	| { mode: 'disabled' }
