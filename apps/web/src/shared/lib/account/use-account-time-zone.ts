import { deviceTimeZone } from '@my-time/client-features/time-zone'
import { useQuery } from '@tanstack/react-query'
import { accountQueries } from './account-queries'

/**
 * The timezone that decides "today" for the account, as the API uses it.
 * The dashboard loads `/auth/me` before any page renders; the device's
 * timezone only stands in if that ever is missing.
 */
export function useAccountTimeZone(): string {
	const { data } = useQuery({
		...accountQueries.me(),
		select: (me) => me.timeZone,
	})

	return data ?? deviceTimeZone()
}
