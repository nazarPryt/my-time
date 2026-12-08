import { useQuery } from '@tanstack/react-query'
import { siteBlockingQueries } from '../api/queries'
import { ERRORS } from './error-messages'
import { useAddSite, useRemoveSite } from './use-site-mutations'

/** The block list and its actions; one line shows why the latest one failed. */
export function useBlockList() {
	const sites = useQuery(siteBlockingQueries.sites())
	const addSite = useAddSite()
	const removeSite = useRemoveSite()

	function error(): string | null {
		const add = addSite.error
		if (add)
			return add.status === 400 || add.status === 409
				? add.value.message
				: ERRORS.add
		if (removeSite.error) return ERRORS.remove
		if (sites.isLoadingError) return ERRORS.load
		return null
	}

	return {
		sites: sites.data ?? [],
		loading: sites.isPending,
		submitting: addSite.isPending,
		error: error(),
		/** Resolves either way, so the form can clear; a failure shows in `error`. */
		addSite: async (domain: string) => {
			removeSite.reset()
			await addSite.mutateAsync(domain).catch(() => {})
		},
		removeSite: (id: string) => {
			addSite.reset()
			removeSite.mutate(id)
		},
	}
}
