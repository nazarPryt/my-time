import type { HomeBankLayout } from '@my-time/contracts'
import type { LucideIcon } from 'lucide-react'
import type { ComponentType } from 'react'
import type { HomeBank } from '../model/use-home-bank'

/** How Settings and the page's layout switcher show a layout; each layout folder's `meta.ts` exports one as `meta`. */
export interface HomeBankLayoutMeta {
	/** The folder's name, and one of HOME_BANK_LAYOUTS in contracts. */
	id: HomeBankLayout
	name: string
	/** One line under the name in Settings. */
	description: string
	/** `import thumbnail from './thumbnail.webp'`: the layout on a computer, 360×224. */
	thumbnail: string
	/** A lucide icon for the switcher in the Home Bank header; `name` is its tooltip. */
	icon: LucideIcon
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

/**
 * What each layout folder's `skeleton.tsx` exports as `LayoutSkeleton`: the
 * layout's shape in grey blocks, shown while Home Bank loads. Only shapes
 * (`Skeleton` from `@/shared/ui/skeleton`); the page wraps it in the
 * `SkeletonStatus` that announces "Loading…". It loads with the page, not
 * lazily like `layout.tsx`, so keep it small and import nothing heavy.
 */
export type HomeBankLayoutSkeleton = ComponentType
