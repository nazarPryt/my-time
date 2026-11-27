import { describe, expect, it } from 'bun:test'
import { monthRange } from '../lib/month-range'
import { hasPgErrorCode, PG_UNIQUE_VIOLATION } from '../lib/pg-error'

describe('monthRange', () => {
	it.each([
		['2026-11', '2026-11-01', '2026-12-01'],
		['2026-12', '2026-12-01', '2027-01-01'],
		['2028-02', '2028-02-01', '2028-03-01'],
	])('%p runs from %p up to %p', (month, from, to) => {
		expect(monthRange(month)).toEqual({ from, to })
	})
})

describe('hasPgErrorCode', () => {
	it('finds the code on the error or on any cause', () => {
		const pgError = Object.assign(new Error('duplicate key'), {
			code: PG_UNIQUE_VIOLATION,
		})
		expect(hasPgErrorCode(pgError, PG_UNIQUE_VIOLATION)).toBe(true)
		expect(
			hasPgErrorCode(
				new Error('query failed', { cause: pgError }),
				PG_UNIQUE_VIOLATION,
			),
		).toBe(true)
	})

	it('is false for other errors and non-errors', () => {
		expect(hasPgErrorCode(new Error('boom'), PG_UNIQUE_VIOLATION)).toBe(false)
		expect(hasPgErrorCode(undefined, PG_UNIQUE_VIOLATION)).toBe(false)
		expect(hasPgErrorCode('23505', PG_UNIQUE_VIOLATION)).toBe(false)
	})
})
