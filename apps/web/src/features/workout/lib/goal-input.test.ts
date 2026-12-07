import { describe, expect, test } from 'bun:test'
import { MAX_GOAL_REPS, parseGoal, stepGoal } from './goal-input'

describe('parseGoal', () => {
	test('reads a whole number', () => {
		expect(parseGoal('120')).toBe(120)
		expect(parseGoal(' 75 ')).toBe(75)
	})

	test('accepts 1 and the maximum', () => {
		expect(parseGoal('1')).toBe(1)
		expect(parseGoal(String(MAX_GOAL_REPS))).toBe(MAX_GOAL_REPS)
	})

	test('rejects zero, numbers above the maximum and anything else', () => {
		expect(parseGoal('0')).toBeNull()
		expect(parseGoal(String(MAX_GOAL_REPS + 1))).toBeNull()
		expect(parseGoal('')).toBeNull()
		expect(parseGoal('12.5')).toBeNull()
		expect(parseGoal('-5')).toBeNull()
		expect(parseGoal('1e3')).toBeNull()
	})
})

describe('stepGoal', () => {
	test('moves a multiple of 5 by 5', () => {
		expect(stepGoal(100, 1)).toBe(105)
		expect(stepGoal(100, -1)).toBe(95)
	})

	test('snaps any other number to the nearest multiple of 5 that way', () => {
		expect(stepGoal(103, 1)).toBe(105)
		expect(stepGoal(103, -1)).toBe(100)
	})

	test('stays between 1 and the maximum', () => {
		expect(stepGoal(5, -1)).toBe(1)
		expect(stepGoal(1, -1)).toBe(1)
		expect(stepGoal(1, 1)).toBe(5)
		expect(stepGoal(MAX_GOAL_REPS, 1)).toBe(MAX_GOAL_REPS)
	})
})
