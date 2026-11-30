import { afterEach, beforeAll, describe, expect, it } from 'bun:test'
import { treaty } from '@elysiajs/eden'
import { HOME_BANK_ERRORS } from '@my-time/contracts'
import { addMinutes, subSeconds } from 'date-fns'
import { app } from '@/app'
import { cleanDatabase, runMigrations } from '@/test/setup'
import { bankTelegramLinksRepository } from '../repository'
import { setHomeBankBotUsername } from '../telegram/bot-identity'
import { registerUser, resetFlags } from './fixtures'

const api = treaty(app, { parseDate: false }).api.v1
const telegram = api['home-bank'].telegram

const IN_TEN_MINUTES = () => addMinutes(new Date(), 10)

beforeAll(async () => {
	await runMigrations()
	await cleanDatabase()
})

afterEach(async () => {
	setHomeBankBotUsername(undefined)
	resetFlags()
	await cleanDatabase()
})

describe('GET /home-bank/telegram', () => {
	it('is not connected, and unavailable while the bot is off', async () => {
		const user = await registerUser('bank-tg-status@example.com')
		const { data } = await telegram.get({ headers: user.headers })
		expect(data).toEqual({ connected: false, available: false })
	})

	it('answers 404 while the flag is off', async () => {
		const user = await registerUser('bank-tg-flag@example.com', {
			flag: false,
		})
		const { status } = await telegram.get({ headers: user.headers })
		expect(status).toBe(404)
	})
})

describe('POST /home-bank/telegram/link', () => {
	it('answers 503 while the bot is off', async () => {
		const user = await registerUser('bank-tg-off@example.com')
		const { status, error } = await telegram.link.post(undefined, {
			headers: user.headers,
		})
		expect(status).toBe(503)
		expect(error?.value).toEqual(HOME_BANK_ERRORS.TELEGRAM_NOT_CONFIGURED)
	})

	it('returns a deep link whose token links the chat', async () => {
		setHomeBankBotUsername('home_bank_test_bot')
		const user = await registerUser('bank-tg-link@example.com')

		const { data } = await telegram.link.post(undefined, {
			headers: user.headers,
		})
		const token = data?.deepLink.split('?start=')[1] ?? ''
		expect(data?.deepLink).toStartWith('https://t.me/home_bank_test_bot?start=')

		expect(
			await bankTelegramLinksRepository.linkChat(token, '42'),
		).toMatchObject({ userId: user.userId, chatId: '42' })
		const { data: status } = await telegram.get({ headers: user.headers })
		expect(status).toEqual({ connected: true, available: true })
	})
})

describe('DELETE /home-bank/telegram', () => {
	it('disconnects the chat', async () => {
		const user = await registerUser('bank-tg-disconnect@example.com')
		await bankTelegramLinksRepository.setLinkToken(
			user.userId,
			'token-1',
			IN_TEN_MINUTES(),
		)
		await bankTelegramLinksRepository.linkChat('token-1', '42')

		const { data } = await telegram.delete(undefined, { headers: user.headers })

		expect(data).toEqual({ connected: false, available: false })
		expect(await bankTelegramLinksRepository.findByChatId('42')).toBeNull()
	})
})

describe('bankTelegramLinksRepository.linkChat', () => {
	it('loses to a disconnect that cleared the token first', async () => {
		const user = await registerUser('bank-tg-race@example.com')
		await bankTelegramLinksRepository.setLinkToken(
			user.userId,
			'token',
			IN_TEN_MINUTES(),
		)
		await bankTelegramLinksRepository.unlink(user.userId)
		expect(await bankTelegramLinksRepository.linkChat('token', '42')).toBeNull()
	})

	it('refuses an expired token', async () => {
		const user = await registerUser('bank-tg-expired@example.com')
		await bankTelegramLinksRepository.setLinkToken(
			user.userId,
			'old-token',
			subSeconds(new Date(), 1),
		)
		expect(
			await bankTelegramLinksRepository.linkChat('old-token', '42'),
		).toBeNull()
	})

	it('moves a chat to the account that links it last', async () => {
		const first = await registerUser('bank-tg-first@example.com')
		const second = await registerUser('bank-tg-second@example.com')
		await bankTelegramLinksRepository.setLinkToken(
			first.userId,
			'first',
			IN_TEN_MINUTES(),
		)
		await bankTelegramLinksRepository.setLinkToken(
			second.userId,
			'second',
			IN_TEN_MINUTES(),
		)

		await bankTelegramLinksRepository.linkChat('first', '42')
		await bankTelegramLinksRepository.linkChat('second', '42')

		expect(await bankTelegramLinksRepository.findByChatId('42')).toMatchObject({
			userId: second.userId,
		})
		expect(
			(await bankTelegramLinksRepository.findByUserId(first.userId))?.chatId,
		).toBeNull()
	})
})
