import {
	mutationOptions,
	type QueryKey,
	queryOptions,
} from '@tanstack/react-query'
import { type DataOf, type EdenResponse, type ErrorOf, unwrap } from './unwrap'

/** `queryOptions` for an Eden call; TypeScript can't type what `unwrap` throws, so the error type is read off the response. */
export function apiQueryOptions<
	const TKey extends QueryKey,
	R extends EdenResponse,
>(options: { queryKey: TKey; request: () => Promise<R> }) {
	return queryOptions<DataOf<R>, ErrorOf<R>, DataOf<R>, TKey>({
		queryKey: options.queryKey,
		queryFn: () => unwrap(options.request()),
	})
}

/** `mutationOptions` for an Eden call, typed like `apiQueryOptions`. */
export function apiMutationOptions<TVariables, R extends EdenResponse>(
	request: (variables: TVariables) => Promise<R>,
) {
	return mutationOptions<DataOf<R>, ErrorOf<R>, TVariables>({
		mutationFn: (variables) => unwrap(request(variables)),
	})
}
