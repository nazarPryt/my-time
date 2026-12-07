import { describe, expect, test } from 'bun:test'
import { MAX_SET_REPS, parseReps, stepReps } from './parse-reps'

describe('parseReps', () => {
	test('reads a whole number', () => {
		expect(parseReps('12')).toBe(12)
		expect(parseReps(' 7 ')).toBe(7)
	})

	test('accepts 1 and the maximum', () => {
		expect(parseReps('1')).toBe(1)
		expect(parseReps(String(MAX_SET_REPS))).toBe(MAX_SET_REPS)
	})

	test('rejects zero and numbers above the maximum', () => {
		expect(parseReps('0')).toBeNull()
		expect(parseReps(String(MAX_SET_REPS + 1))).toBeNull()
	})

	test('rejects anything that is not a whole number', () => {
		for (const text of ['', '  ', '-5', '2.5', '1e2', 'ten', '12a']) {
			expect(parseReps(text)).toBeNull()
		}
	})
})

describe('stepReps', () => {
	test('adds or takes away one rep', () => {
		expect(stepReps(12, 1)).toBe(13)
		expect(stepReps(12, -1)).toBe(11)
	})

	test('stays between 1 and the maximum', () => {
		expect(stepReps(1, -1)).toBe(1)
		expect(stepReps(MAX_SET_REPS, 1)).toBe(MAX_SET_REPS)
	})
})
