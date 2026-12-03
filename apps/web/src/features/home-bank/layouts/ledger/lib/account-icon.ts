import { Banknote, CreditCard, Landmark, type LucideIcon } from 'lucide-react'

// Accounts have no type, so the name hints at one; anything else is a card.
const BY_NAME: [RegExp, LucideIcon][] = [
	[/cash|wallet|contanti|готівка/i, Banknote],
	[/sav|deposit|risparm|bank account|заощадж/i, Landmark],
]

/** The icon next to an account in the accounts card. */
export function accountIcon(name: string): LucideIcon {
	return BY_NAME.find(([pattern]) => pattern.test(name))?.[1] ?? CreditCard
}
