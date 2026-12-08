import { CalendarDays } from 'lucide-react'
import type { HomeBankLayoutMeta } from '../layout-contract'
import thumbnail from './thumbnail.webp'

export const meta: HomeBankLayoutMeta = {
	id: 'calendar',
	name: 'Calendar',
	description: 'The month as a calendar, tinted by spending. Add to any day.',
	thumbnail,
	icon: CalendarDays,
}
