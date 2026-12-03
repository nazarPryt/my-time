import { z } from 'zod'
import {
	DEFAULT_HOME_BANK_LAYOUT,
	HomeBankLayoutSchema,
} from '../home-bank/layout'

const HomeBankSettingsSchema = z.object({
	layout: HomeBankLayoutSchema,
})

/** Everything on the Settings page that is saved to the account. */
export const UserSettingsSchema = z.object({
	homeBank: HomeBankSettingsSchema,
})
export type UserSettings = z.infer<typeof UserSettingsSchema>

/** What an account that never changed a setting gets. */
export const DEFAULT_USER_SETTINGS: UserSettings = {
	homeBank: { layout: DEFAULT_HOME_BANK_LAYOUT },
}

/** Changes some settings; anything left out keeps its saved value. */
export const UpdateUserSettingsRequestSchema = z.object({
	homeBank: HomeBankSettingsSchema.partial().optional(),
})
export type UpdateUserSettingsRequest = z.infer<
	typeof UpdateUserSettingsRequestSchema
>
