import { describe, expect, test } from 'bun:test'
import { newestReps } from './newest-reps'

describe('newestReps', () => {
	test('is undefined without sets', () => {
		expect(newestReps([])).toBeUndefined()
	})

	test('takes the most recent set, in any order', () => {
		expect(
			newestReps([
				{ reps: 10, createdAt: '2026-12-07T09:00:00.000Z' },
				{ reps: 22, createdAt: '2026-12-07T09:10:00.000Z' },
				{ reps: 15, createdAt: '2026-12-07T09:05:00.000Z' },
			]),
		).toBe(22)
	})
})
