import { AUTH_ERRORS } from '@my-time/contracts'
import { useMutation, useQuery } from '@tanstack/react-query'
import { getAuthErrorMessage } from '@/shared/lib/auth-error-message'
import { desktopConnectionMutations } from '../api/mutations'
import { desktopConnectionQueries } from '../api/queries'

export type DesktopRequest = { confirmationCode: string; email: string }

export function useDesktopConnection(
	requestId: string,
	onApproved: () => void,
) {
	const request = useQuery({
		...desktopConnectionQueries.request(requestId),
		// A request is used once: never reload it, and forget it when the card closes.
		staleTime: Number.POSITIVE_INFINITY,
		gcTime: 0,
		refetchOnWindowFocus: false,
	})
	const approve = useMutation(desktopConnectionMutations.approve)

	function error(): string {
		if (approve.error) return getAuthErrorMessage(approve.error.value)
		if (request.error)
			return getAuthErrorMessage(
				request.error.value,
				AUTH_ERRORS.DESKTOP_PAIRING_EXPIRED.message,
			)
		return ''
	}

	return {
		request: request.data ?? null,
		error: error(),
		busy: approve.isPending,
		approved: approve.isSuccess,
		connect: () => {
			if (approve.isPending || approve.isSuccess) return
			approve.mutate(requestId, { onSuccess: onApproved })
		},
	}
}
