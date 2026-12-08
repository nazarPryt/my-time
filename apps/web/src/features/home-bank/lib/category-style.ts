import type { BankCategory } from '@my-time/contracts'
import {
	Briefcase,
	Bus,
	CircleDashed,
	Film,
	Gift,
	HeartPulse,
	House,
	type LucideIcon,
	ShoppingBag,
	ShoppingCart,
	Sparkles,
	Tag,
	Utensils,
	Zap,
} from 'lucide-react'

export interface CategoryStyle {
	icon: LucideIcon
	/** A CSS colour; tint backgrounds with `color-mix(in oklch, <color> 16%, transparent)`. */
	color: string
}

// The starter categories every account gets (apps/api …/starter-categories.ts).
const STARTER: Record<string, CategoryStyle> = {
	'income:salary': { icon: Briefcase, color: 'oklch(0.79 0.18 150)' },
	'income:bonus': { icon: Sparkles, color: 'oklch(0.83 0.15 170)' },
	'income:gifts': { icon: Gift, color: 'oklch(0.82 0.15 130)' },
	'income:other': { icon: CircleDashed, color: 'oklch(0.74 0.1 155)' },
	'expense:groceries': { icon: ShoppingCart, color: 'oklch(0.8 0.15 75)' },
	'expense:restaurants': { icon: Utensils, color: 'oklch(0.72 0.17 40)' },
	'expense:transport': { icon: Bus, color: 'oklch(0.76 0.13 230)' },
	'expense:rent': { icon: House, color: 'oklch(0.7 0.17 295)' },
	'expense:utilities': { icon: Zap, color: 'oklch(0.87 0.15 98)' },
	'expense:health': { icon: HeartPulse, color: 'oklch(0.71 0.18 12)' },
	'expense:shopping': { icon: ShoppingBag, color: 'oklch(0.73 0.17 340)' },
	'expense:entertainment': { icon: Film, color: 'oklch(0.77 0.12 195)' },
	'expense:other': { icon: CircleDashed, color: 'oklch(0.7 0.02 260)' },
}

/** Colours for categories the user made; the name picks one, so it never changes. */
const PALETTE = [
	'oklch(0.78 0.14 200)',
	'oklch(0.75 0.15 280)',
	'oklch(0.8 0.14 60)',
	'oklch(0.74 0.16 320)',
	'oklch(0.78 0.13 115)',
	'oklch(0.72 0.15 25)',
	'oklch(0.8 0.1 170)',
	'oklch(0.76 0.12 250)',
] as const

const UNCATEGORISED: CategoryStyle = {
	icon: CircleDashed,
	color: 'oklch(0.7 0.02 260)',
}

function hash(text: string): number {
	let value = 0
	for (const char of text) value = (value * 31 + char.charCodeAt(0)) >>> 0
	return value
}

/** The icon and colour a category has in every layout. No category (deleted) gets a grey dashed circle. */
export function categoryStyle(
	category: Pick<BankCategory, 'name' | 'kind'> | null | undefined,
): CategoryStyle {
	if (!category) return UNCATEGORISED
	const name = category.name.trim().toLowerCase()
	const starter = STARTER[`${category.kind}:${name}`]
	if (starter) return starter
	return {
		icon: Tag,
		color: PALETTE[hash(name) % PALETTE.length] ?? UNCATEGORISED.color,
	}
}
