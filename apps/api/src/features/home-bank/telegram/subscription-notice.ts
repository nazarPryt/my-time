import { logger } from '@shared/logger'
import { TELEGRAM_BOT_NAME } from '../constants'
import {
	bankAccountsRepository,
	bankTelegramLinksRepository,
} from '../repository'
import type { SubscriptionCharge } from '../subscription-service'
import { sendHomeBankMessage } from './bot'
import { isHomeBankBotRunning } from './bot-identity'
import { formatSubscriptionCharge, formatSubscriptionCharges } from './messages'

/**
 * Tells the user's linked chat which bills a check recorded, in one message.
 * Never throws: a failed message never undoes or stops the recording.
 */
export async function notifySubscriptionCharges(
	userId: string,
	charges: SubscriptionCharge[],
): Promise<void> {
	if (charges.length === 0 || !isHomeBankBotRunning()) return
	try {
		const link = await bankTelegramLinksRepository.findByUserId(userId)
		if (!link?.chatId) return
		const accounts = await bankAccountsRepository.listWithBalances(userId)
		const byId = new Map(accounts.map((row) => [row.account.id, row.account]))
		const lines = [...charges]
			.sort((a, b) =>
				a.transaction.occurredOn.localeCompare(b.transaction.occurredOn),
			)
			.map(({ transaction, subscriptionName }) => {
				const account = byId.get(transaction.accountId)
				return formatSubscriptionCharge(
					subscriptionName,
					transaction.amountMinor,
					account ?? { name: '?', currency: 'EUR' },
					transaction.occurredOn,
				)
			})
		await sendHomeBankMessage(
			userId,
			link.chatId,
			formatSubscriptionCharges(lines),
		)
	} catch (error) {
		logger.warn(
			{ bot: TELEGRAM_BOT_NAME, userId, err: error },
			'failed to send Home Bank Telegram message',
		)
	}
}
