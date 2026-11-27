import type { Month } from '@my-time/contracts'

/** Every Home Bank query key starts with `'home-bank'`, so one prefix reaches them all. */
export const homeBankKeys = {
	all: ['home-bank'] as const,
	accounts: ['home-bank', 'accounts'] as const,
	categories: ['home-bank', 'categories'] as const,
	allMonths: ['home-bank', 'month'] as const,
	month: (month: Month) => ['home-bank', 'month', month] as const,
}
