import { treaty } from '@elysiajs/eden'
import type { App } from '@my-time/api'
import { WEB_CONFIG } from '@/shared/config/web-config'
import { fetchWithRefresh } from './fetch-with-refresh'
import { tokenStorage } from './token-storage'

const client = treaty<App>(WEB_CONFIG.API_URL, {
	headers() {
		const token = tokenStorage.getAccessToken()
		return token ? { authorization: `Bearer ${token}` } : {}
	},
	fetcher: fetchWithRefresh,
	// The contracts type dates as strings; without this Eden turns them into Date objects.
	parseDate: false,
})
export const api = client.api.v1
