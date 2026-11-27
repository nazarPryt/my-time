import { api } from '@/shared/lib/api'
import { apiQueryOptions } from '@/shared/lib/query'

/** Every auth query key starts with `'auth'`. */
export const authKeys = {
	me: ['auth', 'me'] as const,
}

export const authQueries = {
	me: () =>
		apiQueryOptions({
			queryKey: authKeys.me,
			request: () => api.auth.me.get(),
		}),
}
