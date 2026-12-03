import type { HomeBankLayout } from '@my-time/contracts'
import type { HomeBank } from '../model/use-home-bank'

/** How Settings shows a layout; each layout folder's `meta.ts` exports one as `meta`. */
export interface HomeBankLayoutMeta {
	/** The folder's name, and one of HOME_BANK_LAYOUTS in contracts. */
	id: HomeBankLayout
	name: string
	/** One line under the name in Settings. */
	description: string
	/** `import thumbnail from './thumbnail.webp'`: the layout on a computer, 360×224. */
	thumbnail: string
}

/**
 * What each layout folder's `layout.tsx` exports as `Layout` receives. The
 * page shows it only once accounts and categories have loaded and there is
 * at least one account; loading, errors and the first account are handled
 * before it.
 */
export interface HomeBankLayoutProps {
	bank: HomeBank
}
