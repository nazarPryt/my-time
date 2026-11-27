import { type ApiError, ApiRequestError } from './api-error'

/** What every Eden Treaty call resolves to. */
export type EdenResponse = { data: unknown; error: unknown }

/** The success body: `BankAccount` for `POST /home-bank/accounts`. */
export type DataOf<R> = R extends { data: infer D; error: null } ? D : never

/** What a failed `unwrap` throws, typed with the route's errors (`{ status: 409; value: HomeBankError } | …`). */
export type ErrorOf<R> = R extends { error: infer E }
	? ApiError<NonNullable<E>>
	: never

/** Eden's `{ data, error }` as a value or a thrown `ApiRequestError`, which is what TanStack Query expects. */
export async function unwrap<R extends EdenResponse>(
	request: Promise<R>,
): Promise<DataOf<R>> {
	const { data, error } = await request
	if (error) {
		const { status, value } = error as { status: number; value: unknown }
		throw new ApiRequestError(status, value)
	}
	return data as DataOf<R>
}
