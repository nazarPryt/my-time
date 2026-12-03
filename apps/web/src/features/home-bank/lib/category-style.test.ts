import { describe, expect, test } from 'bun:test'
import { Briefcase, CircleDashed, ShoppingCart, Tag } from 'lucide-react'
import { categoryStyle } from './category-style'

describe('categoryStyle', () => {
	test('starter categories get their own icon, whatever the case', () => {
		expect(categoryStyle({ name: 'Groceries', kind: 'expense' }).icon).toBe(
			ShoppingCart,
		)
		expect(categoryStyle({ name: ' salary ', kind: 'income' }).icon).toBe(
			Briefcase,
		)
	})

	test('"Other" looks different for income and expenses', () => {
		expect(categoryStyle({ name: 'Other', kind: 'income' }).color).not.toBe(
			categoryStyle({ name: 'Other', kind: 'expense' }).color,
		)
	})

	test('a category the user made always gets the same colour', () => {
		const first = categoryStyle({ name: 'Cat food', kind: 'expense' })
		expect(first.icon).toBe(Tag)
		expect(categoryStyle({ name: 'cat food', kind: 'expense' })).toEqual(first)
	})

	test('no category gets the dashed circle', () => {
		expect(categoryStyle(null).icon).toBe(CircleDashed)
	})
})
