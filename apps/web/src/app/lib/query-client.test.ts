import { describe, expect, test } from 'bun:test'
import { ApiRequestError } from '@/shared/lib/query'
import { createQueryClient, shouldRetry } from './query-client'

describe('shouldRetry', () => {
	test('never retries a 4xx', () => {
		expect(shouldRetry(0, new ApiRequestError(401, null))).toBe(false)
		expect(shouldRetry(0, new ApiRequestError(409, null))).toBe(false)
	})

	test('retries a 5xx or a dropped connection once', () => {
		expect(shouldRetry(0, new ApiRequestError(500, null))).toBe(true)
		expect(shouldRetry(0, new ApiRequestError(503, new TypeError()))).toBe(true)
		expect(shouldRetry(1, new ApiRequestError(503, new TypeError()))).toBe(
			false,
		)
	})

	test('never retries a timeout', () => {
		const timedOut = new DOMException('signal timed out', 'TimeoutError')
		expect(shouldRetry(0, new ApiRequestError(503, timedOut))).toBe(false)
	})
})

describe('createQueryClient', () => {
	test('retries queries with shouldRetry and never retries a mutation', () => {
		const client = createQueryClient()
		expect(client.getDefaultOptions().queries?.retry).toBe(shouldRetry)
		expect(client.getDefaultOptions().mutations?.retry).toBe(false)
	})
})
