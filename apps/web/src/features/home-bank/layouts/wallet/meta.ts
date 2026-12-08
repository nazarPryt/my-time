import { Wallet } from 'lucide-react'
import type { HomeBankLayoutMeta } from '../layout-contract'
import thumbnail from './thumbnail.webp'

export const meta: HomeBankLayoutMeta = {
	id: 'wallet',
	name: 'Wallet',
	description:
		'Swipe account cards, tap Expense or Income, enter it on a keypad.',
	thumbnail,
	icon: Wallet,
}
