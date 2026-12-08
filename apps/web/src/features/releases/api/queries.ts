import { api } from '@/shared/lib/api'
import { apiQueryOptions } from '@/shared/lib/query'
import { releasesKeys } from './keys'

export const releasesQueries = {
	seen: () =>
		apiQueryOptions({
			queryKey: releasesKeys.seen,
			request: () => api.releases.seen.get(),
		}),
}
