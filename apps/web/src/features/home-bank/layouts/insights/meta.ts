import { ChartPie } from 'lucide-react'
import type { HomeBankLayoutMeta } from '../layout-contract'
import thumbnail from './thumbnail.webp'

export const meta: HomeBankLayoutMeta = {
	id: 'insights',
	name: 'Month Insights',
	description:
		'What’s left over, where it went and a chart by day. Tap to filter.',
	thumbnail,
	icon: ChartPie,
}
