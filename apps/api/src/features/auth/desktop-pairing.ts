import type {
	DesktopPairingPoll,
	DesktopPairingStart,
} from '@my-time/contracts'
import type { JwtHandle } from '@shared/jwt'
import { logger } from '@shared/logger'
import { addSeconds } from 'date-fns'
import {
	DESKTOP_CONFIRMATION_CODE_BYTES,
	DESKTOP_DEVICE_SECRET_BYTES,
	DESKTOP_PAIRING_POLL_SECONDS,
	DESKTOP_PAIRING_TTL_SECONDS,
} from './constants'
import { desktopPairingRepository } from './desktop-pairing-repository'
import { randomHex, sha256Hex } from './lib/hash'
import { signTokenPair } from './lib/tokens'

export const desktopPairingService = {
	async start(address: string): Promise<DesktopPairingStart | null> {
		const now = new Date()
		const deviceSecret = randomHex(DESKTOP_DEVICE_SECRET_BYTES)
		const row = await desktopPairingRepository.create({
			secretHash: sha256Hex(deviceSecret),
			requestKey: sha256Hex(address),
			confirmationCode: randomHex(
				DESKTOP_CONFIRMATION_CODE_BYTES,
			).toUpperCase(),
			createdAt: now,
			expiresAt: addSeconds(now, DESKTOP_PAIRING_TTL_SECONDS),
			nextPollAt: addSeconds(now, DESKTOP_PAIRING_POLL_SECONDS),
		})
		if (!row) {
			logger.warn('desktop pairing rate limited')
			return null
		}
		return {
			requestId: row.id,
			deviceSecret,
			confirmationCode: row.confirmationCode,
			expiresIn: DESKTOP_PAIRING_TTL_SECONDS,
			interval: DESKTOP_PAIRING_POLL_SECONDS,
		}
	},
	info: desktopPairingRepository.info,
	async approve(requestId: string, userId: string): Promise<boolean> {
		const approved = await desktopPairingRepository.approve(requestId, userId)
		if (approved) logger.info({ userId }, 'desktop connection approved')
		return approved
	},
	poll(
		jwt: JwtHandle,
		requestId: string,
		deviceSecret: string,
	): Promise<DesktopPairingPoll> {
		return desktopPairingRepository.poll(
			requestId,
			sha256Hex(deviceSecret),
			(userId) => signTokenPair(jwt, userId),
		)
	},
}
