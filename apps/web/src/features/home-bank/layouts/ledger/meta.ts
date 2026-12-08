import { Rows3 } from 'lucide-react'
import type { HomeBankLayoutMeta } from '../layout-contract'
import thumbnail from './thumbnail.webp'

export const meta: HomeBankLayoutMeta = {
	id: 'ledger',
	name: 'Quick Ledger',
	description:
		'The list by day beside an always-open form. Press N, type, Enter.',
	thumbnail,
	icon: Rows3,
}
