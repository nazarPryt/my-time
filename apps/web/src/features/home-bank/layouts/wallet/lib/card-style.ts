import type { BankAccount } from '@my-time/contracts'
import {
	Banknote,
	CreditCard,
	Landmark,
	type LucideIcon,
	PiggyBank,
} from 'lucide-react'

export interface CardStyle {
	/** A CSS background: the card's gradient. */
	background: string
	icon: LucideIcon
	/** A colour for the balance when white would look plain on the card. */
	balanceColor?: string
}

/** The "All accounts" card: dark slate, like the page. */
export const ALL_ACCOUNTS_BACKGROUND =
	'linear-gradient(135deg, oklch(0.3 0.04 262), oklch(0.22 0.035 264))'

/** One per account, in the order the accounts were made; repeats after the last. */
const GRADIENTS: readonly Omit<CardStyle, 'icon'>[] = [
	{
		background:
			'linear-gradient(135deg, oklch(0.5 0.2 262), oklch(0.36 0.19 280))',
	},
	{
		background:
			'linear-gradient(135deg, oklch(0.52 0.12 165), oklch(0.36 0.09 190))',
	},
	{
		background:
			'linear-gradient(135deg, oklch(0.48 0.17 305), oklch(0.33 0.14 320))',
	},
	{
		background:
			'linear-gradient(135deg, oklch(0.27 0.01 260), oklch(0.16 0.01 260))',
		balanceColor: 'oklch(0.9 0.15 95)',
	},
	{
		background:
			'linear-gradient(135deg, oklch(0.56 0.15 50), oklch(0.4 0.14 30))',
	},
	{
		background:
			'linear-gradient(135deg, oklch(0.5 0.1 220), oklch(0.34 0.08 240))',
	},
]

/** A cash wallet gets banknotes, savings a bank or a piggy bank, anything else a card. */
function iconFor(name: string): LucideIcon {
	const lower = name.toLowerCase()
	if (/cash|wallet|contanti/.test(lower)) return Banknote
	if (/piggy|jar/.test(lower)) return PiggyBank
	if (/saving|deposit|reserve|risparm/.test(lower)) return Landmark
	return CreditCard
}

/** How the account's card looks; `index` is its place in the account list. */
export function cardStyle(
	account: Pick<BankAccount, 'name'>,
	index: number,
): CardStyle {
	const gradient = GRADIENTS[index % GRADIENTS.length]
	return { ...gradient, icon: iconFor(account.name) }
}
