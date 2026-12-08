import { useMutation, useQueryClient } from '@tanstack/react-query'
import { releasesMutations } from '../api/mutations'
import { releasesQueries } from '../api/queries'

/** Hides the dot at once, in every sidebar; a failed save brings it back. */
export function useMarkSeen() {
	const queryClient = useQueryClient()

	const { queryKey } = releasesQueries.seen()

	return useMutation({
		...releasesMutations.markSeen,
		onMutate: async (version) => {
			// A focus refetch landing now would bring the old version back.
			await queryClient.cancelQueries({ queryKey })
			const previous = queryClient.getQueryData(queryKey)
			queryClient.setQueryData(queryKey, { lastSeenVersion: version })
			return { previous }
		},
		onError: (_error, _version, context) => {
			queryClient.setQueryData(queryKey, context?.previous)
		},
		onSuccess: (seen) => {
			queryClient.setQueryData(queryKey, seen)
		},
	})
}
