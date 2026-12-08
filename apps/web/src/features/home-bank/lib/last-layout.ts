import { type HomeBankLayout, HomeBankLayoutSchema } from '@my-time/contracts'

export const LAST_LAYOUT_KEY = 'home-bank:last-layout'

/**
 * The layout this browser showed last: a hint for the skeleton on a cold load,
 * before the saved setting arrives. The setting itself stays on the account.
 */
export function readLastLayout(): HomeBankLayout | null {
	try {
		const parsed = HomeBankLayoutSchema.safeParse(
			localStorage.getItem(LAST_LAYOUT_KEY),
		)
		return parsed.success ? parsed.data : null
	} catch {
		return null
	}
}

export function rememberLayout(layout: HomeBankLayout) {
	try {
		localStorage.setItem(LAST_LAYOUT_KEY, layout)
	} catch {
		// Storage blocked (private window): the skeleton falls back to the default.
	}
}
