import { api } from '@/shared/lib/api'

export async function generateExtensionToken() {
	return api.auth['extension-token'].post()
}
