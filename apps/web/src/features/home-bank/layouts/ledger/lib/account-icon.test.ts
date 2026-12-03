import { describe, expect, test } from 'bun:test'
import { Banknote, CreditCard, Landmark } from 'lucide-react'
import { accountIcon } from './account-icon'

describe('accountIcon', () => {
	test('guesses the kind of account from its name', () => {
		expect(accountIcon('Cash')).toBe(Banknote)
		expect(accountIcon('my wallet')).toBe(Banknote)
		expect(accountIcon('Savings')).toBe(Landmark)
		expect(accountIcon('Main card')).toBe(CreditCard)
		expect(accountIcon('Monobank')).toBe(CreditCard)
	})
})
