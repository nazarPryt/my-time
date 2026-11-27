import { HomeBankErrorSchema } from '@my-time/contracts'

/** The API's own message ("You already have an account with this name"), else `fallback`. */
export function apiErrorMessage(
	error: { value: unknown } | null,
	fallback: string,
): string {
	const parsed = HomeBankErrorSchema.safeParse(error?.value)
	return parsed.success ? parsed.data.message : fallback
}
