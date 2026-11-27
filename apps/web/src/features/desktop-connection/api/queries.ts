import { api } from '@/shared/lib/api'
import { apiQueryOptions } from '@/shared/lib/query'
import { desktopConnectionKeys } from './keys'

const pairing = api.auth['desktop-pairing']

/** The code to compare and the account that will connect, shown as one unit. */
async function fetchRequest(requestId: string) {
	const [request, account] = await Promise.all([
		pairing.info.post({ requestId }),
		api.auth.me.get(),
	])
	if (request.error) return request
	if (account.error) return account
	return {
		data: {
			confirmationCode: request.data.confirmationCode,
			email: account.data.email,
		},
		error: null,
	}
}

export const desktopConnectionQueries = {
	request: (requestId: string) =>
		apiQueryOptions({
			queryKey: desktopConnectionKeys.request(requestId),
			request: () => fetchRequest(requestId),
		}),
}
