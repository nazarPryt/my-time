import {
	DEFAULT_USER_SETTINGS,
	HomeBankLayoutSchema,
	type UpdateUserSettingsRequest,
	type UserSettings,
} from '@my-time/contracts'
import { z } from 'zod'

/**
 * Saved JSON may come from an older build: an option that no longer exists,
 * or a section that was never saved, reads back as its default instead of
 * failing the whole page.
 */
const StoredSettingsSchema = z
	.object({
		homeBank: z
			.object({
				layout: HomeBankLayoutSchema.catch(
					DEFAULT_USER_SETTINGS.homeBank.layout,
				),
			})
			.catch(DEFAULT_USER_SETTINGS.homeBank),
	})
	.catch(DEFAULT_USER_SETTINGS)

/** `null` (nothing saved yet) gives the defaults. */
export function readStoredSettings(stored: unknown): UserSettings {
	return StoredSettingsSchema.parse(stored ?? {})
}

/** The saved settings with a change on top; a section the change leaves out stays as it was. */
export function applySettingsChange(
	current: UserSettings,
	change: UpdateUserSettingsRequest,
): UserSettings {
	return {
		...current,
		homeBank: { ...current.homeBank, ...change.homeBank },
	}
}
