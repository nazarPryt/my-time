import { AUTH_ERRORS } from '@my-time/contracts'
import { api } from '@/shared/lib/api'
import { getAuthErrorMessage } from '@/shared/lib/auth-error-message'

export async function loadDesktopRequest(requestId: string) {
	const [request, account] = await Promise.all([
		api.auth['desktop-pairing'].info.post({ requestId }),
		api.auth.me.get(),
	])
	if (request.error || !request.data || account.error || !account.data)
		throw new Error(
			getAuthErrorMessage(
				request.error?.value,
				AUTH_ERRORS.DESKTOP_PAIRING_EXPIRED.message,
			),
		)
	return {
		confirmationCode: request.data.confirmationCode,
		email: account.data.email,
	}
}

export async function approveDesktopRequest(requestId: string) {
	const result = await api.auth['desktop-pairing'].approve.post({ requestId })
	if (result.error) throw new Error(getAuthErrorMessage(result.error.value))
}
