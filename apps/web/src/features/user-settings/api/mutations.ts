import type { UpdateUserSettingsRequest } from '@my-time/contracts'
import { api } from '@/shared/lib/api'
import { apiMutationOptions } from '@/shared/lib/query'

export const userSettingsMutations = {
	update: apiMutationOptions((change: UpdateUserSettingsRequest) =>
		api.settings.patch(change),
	),
}
