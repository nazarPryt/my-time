import {
	DEFAULT_USER_SETTINGS,
	type UpdateUserSettingsRequest,
	type UserSettings,
} from '@my-time/contracts'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { userSettingsMutations } from '../api/mutations'
import { userSettingsQueries } from '../api/queries'

/** Settings with a change on top; what the change leaves out stays. */
function withChange(
	settings: UserSettings,
	change: UpdateUserSettingsRequest,
): UserSettings {
	return {
		...settings,
		homeBank: { ...settings.homeBank, ...change.homeBank },
	}
}

/**
 * The account's settings; null while they load. A failed read gives the
 * defaults, so a settings outage never keeps a page from showing.
 */
export function useUserSettings(): UserSettings | null {
	const query = useQuery(userSettingsQueries.all())

	if (query.isError) return DEFAULT_USER_SETTINGS
	return query.data ?? null
}

/** Shows a change at once, everywhere it's read; a failed save puts the old value back. */
export function useUpdateUserSettings() {
	const queryClient = useQueryClient()

	const { queryKey } = userSettingsQueries.all()

	return useMutation({
		...userSettingsMutations.update,
		onMutate: async (change) => {
			// A focus refetch landing now would bring the old value back.
			await queryClient.cancelQueries({ queryKey })
			const previous = queryClient.getQueryData(queryKey)
			if (previous)
				queryClient.setQueryData(queryKey, withChange(previous, change))
			return { previous }
		},
		onError: (_error, _change, context) => {
			queryClient.setQueryData(queryKey, context?.previous)
		},
		onSuccess: (settings) => {
			queryClient.setQueryData(queryKey, settings)
		},
	})
}
