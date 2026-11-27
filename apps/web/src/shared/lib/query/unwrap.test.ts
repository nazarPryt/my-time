import { describe, expect, test } from 'bun:test'
import {
	ApiRequestError,
	isApiError,
	isClientError,
	isTimeout,
} from './api-error'
import { unwrap } from './unwrap'

type Response =
	| { data: { id: string }; error: null }
	| { data: null; error: { status: 409; value: { message: string } } }

const ok = (): Promise<Response> =>
	Promise.resolve({ data: { id: 'a1' }, error: null })
const conflict = (): Promise<Response> =>
	Promise.resolve({
		data: null,
		error: { status: 409, value: { message: 'Name taken' } },
	})

describe('unwrap', () => {
	test('returns the body of a successful response', async () => {
		expect(await unwrap(ok())).toEqual({ id: 'a1' })
	})

	test('throws an ApiRequestError carrying the status and body', async () => {
		const error = await unwrap(conflict()).catch((e: unknown) => e)
		expect(error).toBeInstanceOf(ApiRequestError)
		expect(error).toMatchObject({
			status: 409,
			value: { message: 'Name taken' },
			message: 'API request failed with status 409',
		})
		expect(isApiError(error)).toBe(true)
	})
})

describe('isClientError', () => {
	test('is true only for a 4xx answer', () => {
		expect(isClientError(new ApiRequestError(404, null))).toBe(true)
		expect(isClientError(new ApiRequestError(499, null))).toBe(true)
		expect(isClientError(new ApiRequestError(500, null))).toBe(false)
		// Eden reports a dropped connection as 503.
		expect(isClientError(new ApiRequestError(503, new TypeError()))).toBe(false)
		expect(isClientError(new Error('bug'))).toBe(false)
	})
})

describe('isTimeout', () => {
	test('is true only for a request that hit the fetch timeout', () => {
		const timedOut = new DOMException('signal timed out', 'TimeoutError')
		const aborted = new DOMException('aborted', 'AbortError')
		expect(isTimeout(new ApiRequestError(503, timedOut))).toBe(true)
		expect(isTimeout(new ApiRequestError(503, aborted))).toBe(false)
		expect(isTimeout(new ApiRequestError(503, new TypeError()))).toBe(false)
		expect(isTimeout(timedOut)).toBe(false)
	})
})
