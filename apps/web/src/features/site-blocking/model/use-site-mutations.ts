import { useMutation, useQueryClient } from '@tanstack/react-query'
import { siteBlockingMutations } from '../api/mutations'
import { siteBlockingQueries } from '../api/queries'
import { requestExtensionSync } from '../lib/extension-protocol'
import { reinsertAt } from '../lib/reinsert-at'

export function useAddSite() {
	const queryClient = useQueryClient()

	return useMutation({
		...siteBlockingMutations.addSite,
		// The response is the new site, so no refetch is needed.
		onSuccess: (site) => {
			queryClient.setQueryData(
				siteBlockingQueries.sites().queryKey,
				(sites) => sites && [...sites, site],
			)
			requestExtensionSync()
		},
	})
}

/** The row goes at once and comes back where it was if the server fails. */
export function useRemoveSite() {
	const queryClient = useQueryClient()

	const { queryKey } = siteBlockingQueries.sites()

	return useMutation({
		...siteBlockingMutations.removeSite,
		onMutate: async (id) => {
			// A refetch landing now would bring the row back.
			await queryClient.cancelQueries({ queryKey })
			const sites = queryClient.getQueryData(queryKey) ?? []
			const index = sites.findIndex((site) => site.id === id)
			queryClient.setQueryData(
				queryKey,
				sites.filter((site) => site.id !== id),
			)
			return { removed: sites[index], index }
		},
		onError: (_error, _id, context) => {
			const removed = context?.removed
			if (!removed) return
			// Not a snapshot restore: a site added meanwhile stays.
			queryClient.setQueryData(
				queryKey,
				(sites) => sites && reinsertAt(sites, removed, context.index),
			)
		},
		onSuccess: () => requestExtensionSync(),
	})
}
