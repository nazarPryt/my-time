import {
	DEFAULT_HOME_BANK_LAYOUT,
	type HomeBankLayout,
} from '@my-time/contracts'

/** The saved layout, or the default when this build has no folder for it. */
export function pickLayout<Layout extends { id: HomeBankLayout }>(
	layouts: readonly Layout[],
	id: HomeBankLayout,
): Layout {
	const layout =
		layouts.find((l) => l.id === id) ??
		layouts.find((l) => l.id === DEFAULT_HOME_BANK_LAYOUT) ??
		layouts[0]
	if (!layout) throw new Error('Home Bank has no layout folders')
	return layout
}
