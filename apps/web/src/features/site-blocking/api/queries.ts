import { api } from '@/shared/lib/api'
import { apiQueryOptions } from '@/shared/lib/query'
import { siteBlockingKeys } from './keys'

export const siteBlockingQueries = {
	sites: () =>
		apiQueryOptions({
			queryKey: siteBlockingKeys.sites,
			request: () => api['site-blocking'].get(),
		}),
}
