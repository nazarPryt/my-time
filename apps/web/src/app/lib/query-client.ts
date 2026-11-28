import { QueryClient } from '@tanstack/react-query'
import { isClientError, isTimeout } from '@/shared/lib/query'

/** One retry, a second later, for a dropped connection or a 5xx during a deploy; a 4xx won't change, and a timeout already waited 15 s. */
export function shouldRetry(failureCount: number, error: unknown): boolean {
	return failureCount < 1 && !isClientError(error) && !isTimeout(error)
}

export function createQueryClient() {
	return new QueryClient({
		defaultOptions: {
			queries: {
				retry: shouldRetry,
				// Revisiting a page or month within 30 s reuses what is on screen; changes invalidate it anyway.
				staleTime: 30_000,
				// Coming back to the tab picks up entries made elsewhere (Telegram, another device).
				refetchOnWindowFocus: true,
			},
			// Sending a write twice could save it twice.
			mutations: { retry: false },
		},
	})
}

/** The app's one cache; the dashboard empties it when the user signs out. */
export const queryClient = createQueryClient()
