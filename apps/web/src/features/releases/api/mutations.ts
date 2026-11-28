import { api } from '@/shared/lib/api'
import { apiMutationOptions } from '@/shared/lib/query'

export const releasesMutations = {
	markSeen: apiMutationOptions((version: string) =>
		api.releases.seen.put({ version }),
	),
}
