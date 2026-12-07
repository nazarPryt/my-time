import { db } from '@db'
import { notifySessionChange } from '@features/time-tracker/session-notifications'
import {
	type AccountTimeZone,
	canonicalTimeZone,
	type UpdateTimeZoneRequest,
	type UpdateUserSettingsRequest,
	type UserSettings,
} from '@my-time/contracts'
import { logger } from '@shared/logger'
import { forgetUserTimeZone } from '@shared/time-zone'
import { applySettingsChange, readStoredSettings } from './lib/stored-settings'
import { userSettingsRepository } from './repository'

export const userSettingsService = {
	get: async (userId: string): Promise<UserSettings> =>
		readStoredSettings(await userSettingsRepository.find(userId)),

	update: (
		userId: string,
		change: UpdateUserSettingsRequest,
	): Promise<UserSettings> =>
		userSettingsRepository.update(userId, (saved) =>
			applySettingsChange(readStoredSettings(saved), change),
		),

	/**
	 * Changes which timezone decides "today". Past daily totals re-bucket
	 * into the new days, since sessions are split into days on read.
	 */
	updateTimeZone: async (
		userId: string,
		change: UpdateTimeZoneRequest,
	): Promise<AccountTimeZone | null> => {
		// The schema already rejected names Intl doesn't know.
		const timeZone = canonicalTimeZone(change.timeZone) ?? change.timeZone
		const saved = await userSettingsRepository.updateTimeZone(
			userId,
			timeZone,
			change.timeZoneMode,
		)
		if (!saved) return null
		// Forget first: the notified streams read the timezone again for the
		// new day boundaries.
		forgetUserTimeZone(userId)
		await notifySessionChange(db, userId)
		logger.info(
			{ userId, timeZone, timeZoneMode: saved.timeZoneMode },
			'account timezone changed',
		)
		return saved
	},
}
