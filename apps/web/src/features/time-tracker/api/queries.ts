import { api } from '@/shared/lib/api'
import { apiQueryOptions } from '@/shared/lib/query'
import { timeTrackerKeys } from './keys'

export const timeTrackerQueries = {
	weekly: () =>
		apiQueryOptions({
			queryKey: timeTrackerKeys.weekly,
			request: () => api['time-tracker'].weekly.get(),
		}),
}
