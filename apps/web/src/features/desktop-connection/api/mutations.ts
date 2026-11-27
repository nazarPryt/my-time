import { api } from '@/shared/lib/api'
import { apiMutationOptions } from '@/shared/lib/query'

export const desktopConnectionMutations = {
	approve: apiMutationOptions((requestId: string) =>
		api.auth['desktop-pairing'].approve.post({ requestId }),
	),
}
