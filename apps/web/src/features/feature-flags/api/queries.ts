import { api } from '@/shared/lib/api'
import { apiQueryOptions } from '@/shared/lib/query'
import { featureFlagsKeys } from './keys'

export const featureFlagsQueries = {
	enabled: () =>
		apiQueryOptions({
			queryKey: featureFlagsKeys.enabled,
			request: () => api['feature-flags'].get(),
		}),
}
