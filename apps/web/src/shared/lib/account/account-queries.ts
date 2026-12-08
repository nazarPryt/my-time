import { api } from '@/shared/lib/api'
import { apiQueryOptions } from '@/shared/lib/query'

/**
 * The signed-in account (`/auth/me`). It lives in shared/ because every
 * feature reads the account's timezone from it.
 */
export const accountKeys = {
	me: ['auth', 'me'] as const,
}

export const accountQueries = {
	me: () =>
		apiQueryOptions({
			queryKey: accountKeys.me,
			request: () => api.auth.me.get(),
		}),
}
