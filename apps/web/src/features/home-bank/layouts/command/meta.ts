import { Command } from 'lucide-react'
import type { HomeBankLayoutMeta } from '../layout-contract'
import thumbnail from './thumbnail.webp'

export const meta: HomeBankLayoutMeta = {
	id: 'command',
	name: 'Command Bar',
	description:
		'Type “12.50 groceries cash yesterday” and press Enter. Same words as the bot.',
	thumbnail,
	icon: Command,
}
