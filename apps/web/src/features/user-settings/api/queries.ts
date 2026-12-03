import { api } from '@/shared/lib/api'
import { apiQueryOptions } from '@/shared/lib/query'
import { userSettingsKeys } from './keys'

export const userSettingsQueries = {
	all: () =>
		apiQueryOptions({
			queryKey: userSettingsKeys.all,
			request: () => api.settings.get(),
		}),
}
