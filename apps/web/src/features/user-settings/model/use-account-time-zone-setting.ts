import { deviceTimeZone } from '@my-time/client-features/time-zone'
import type { AccountTimeZone, MeResponse } from '@my-time/contracts'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { accountQueries } from '@/shared/lib/account'
import { userSettingsMutations } from '../api/mutations'
import { applyAccountTimeZone } from './apply-account-time-zone'

function toAccountTimeZone(me: MeResponse): AccountTimeZone {
	return { timeZone: me.timeZone, timeZoneMode: me.timeZoneMode }
}

/** The account's timezone and how it is kept (null while loading), and a way to change both. */
export function useAccountTimeZoneSetting() {
	const queryClient = useQueryClient()
	const account = useQuery({
		...accountQueries.me(),
		select: toAccountTimeZone,
	})
	const save = useMutation({
		...userSettingsMutations.timeZone,
		onSuccess: (saved) => applyAccountTimeZone(queryClient, saved),
	})

	return {
		account: account.data ?? null,
		device: deviceTimeZone(),
		save: save.mutate,
		saving: save.isPending,
		failed: save.isError,
	}
}
