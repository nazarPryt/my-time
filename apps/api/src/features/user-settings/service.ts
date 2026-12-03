import type {
	UpdateUserSettingsRequest,
	UserSettings,
} from '@my-time/contracts'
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
}
