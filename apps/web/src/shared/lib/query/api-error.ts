/** Thrown by `unwrap` when a request fails, so `instanceof` works on any caught error. */
export class ApiRequestError extends Error {
	readonly status: number
	readonly value: unknown

	constructor(status: number, value: unknown) {
		super(`API request failed with status ${status}`)
		this.name = 'ApiRequestError'
		this.status = status
		this.value = value
	}
}

/** A failed request with its route's errors: in `ApiError<{ status: 409; value: HomeBankError }>`, `status === 409` narrows `value`. */
export type ApiError<E = { status: number; value: unknown }> = ApiRequestError &
	E

export function isApiError(error: unknown): error is ApiRequestError {
	return error instanceof ApiRequestError
}

/** 4xx: the request itself is wrong, so sending it again gets the same answer. */
export function isClientError(error: unknown): boolean {
	return isApiError(error) && error.status >= 400 && error.status < 500
}

/** The request hit the 15 s fetch timeout; Eden reports it as a 503 carrying a `TimeoutError`. */
export function isTimeout(error: unknown): boolean {
	return (
		isApiError(error) &&
		error.value instanceof DOMException &&
		error.value.name === 'TimeoutError'
	)
}
