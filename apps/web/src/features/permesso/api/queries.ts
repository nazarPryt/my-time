import { api } from '@/shared/lib/api'
import { apiQueryOptions } from '@/shared/lib/query'
import { permessoKeys } from './keys'

export const permessoQueries = {
	status: () =>
		apiQueryOptions({
			queryKey: permessoKeys.status,
			request: () => api.permesso.get(),
		}),
	history: () =>
		apiQueryOptions({
			queryKey: permessoKeys.history,
			request: () => api.permesso.history.get(),
		}),
}
