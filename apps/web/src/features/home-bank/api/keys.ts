import type { Month } from '@my-time/contracts'

export const homeBankKeys = {
	all: ['home-bank'] as const,
	accounts: ['home-bank', 'accounts'] as const,
	categories: ['home-bank', 'categories'] as const,
	telegram: ['home-bank', 'telegram'] as const,
	subscriptions: ['home-bank', 'subscriptions'] as const,
	allMonths: ['home-bank', 'month'] as const,
	month: (month: Month) => ['home-bank', 'month', month] as const,
}
