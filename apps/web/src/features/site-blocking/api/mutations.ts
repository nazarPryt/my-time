import { api } from '@/shared/lib/api'
import { apiMutationOptions } from '@/shared/lib/query'

export const siteBlockingMutations = {
	addSite: apiMutationOptions((domain: string) =>
		api['site-blocking'].post({ domain }),
	),
	removeSite: apiMutationOptions((id: string) =>
		api['site-blocking']({ id }).delete(),
	),
	/** A fresh token the extension signs in with. */
	createExtensionToken: apiMutationOptions(() =>
		api.auth['extension-token'].post(),
	),
}
