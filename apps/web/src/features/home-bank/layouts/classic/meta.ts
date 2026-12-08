import { LayoutGrid } from 'lucide-react'
import type { HomeBankLayoutMeta } from '../layout-contract'
import thumbnail from './thumbnail.webp'

export const meta: HomeBankLayoutMeta = {
	id: 'classic',
	name: 'Classic',
	description:
		'Account cards, the month’s totals and one list. Add in a dialog.',
	thumbnail,
	icon: LayoutGrid,
}
