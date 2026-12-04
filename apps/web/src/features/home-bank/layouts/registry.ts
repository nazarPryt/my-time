import { HOME_BANK_LAYOUTS, type HomeBankLayout } from '@my-time/contracts'
import { type ComponentType, lazy } from 'react'
import type {
	HomeBankLayoutMeta,
	HomeBankLayoutProps,
	HomeBankLayoutSkeleton,
} from './layout-contract'
import { pickLayout } from './pick-layout'

// Every folder here with a meta.ts and a layout.tsx is a layout. Adding one
// needs no other change, and deleting its folder removes it. A layout's code
// loads only when it is shown.
const metas = import.meta.glob<HomeBankLayoutMeta>('./*/meta.ts', {
	eager: true,
	import: 'meta',
})
const views = import.meta.glob<ComponentType<HomeBankLayoutProps>>(
	'./*/layout.tsx',
	{ import: 'Layout' },
)
// Skeletons load with the page: they show while a layout's code is loading.
const skeletons = import.meta.glob<HomeBankLayoutSkeleton>('./*/skeleton.tsx', {
	eager: true,
	import: 'LayoutSkeleton',
})

export interface RegisteredLayout extends HomeBankLayoutMeta {
	View: ComponentType<HomeBankLayoutProps>
	Skeleton: HomeBankLayoutSkeleton
}

function register(): RegisteredLayout[] {
	const layouts = Object.entries(metas).flatMap(([path, meta]) => {
		const load = views[path.replace(/meta\.ts$/, 'layout.tsx')]
		const Skeleton = skeletons[path.replace(/meta\.ts$/, 'skeleton.tsx')]
		if (!load || !Skeleton) return []
		const View = lazy(() => load().then((Layout) => ({ default: Layout })))
		return [{ ...meta, View, Skeleton }]
	})
	return layouts.sort(
		(a, b) => HOME_BANK_LAYOUTS.indexOf(a.id) - HOME_BANK_LAYOUTS.indexOf(b.id),
	)
}

/** In the order of HOME_BANK_LAYOUTS. */
export const HOME_BANK_LAYOUT_LIST = register()

export function findLayout(id: HomeBankLayout): RegisteredLayout {
	return pickLayout(HOME_BANK_LAYOUT_LIST, id)
}
