/** The most reps one typed-in set can have, to catch a typo like 1000. */
export const MAX_SET_REPS = 999

/** Reps typed by hand: a whole number from 1 to MAX_SET_REPS, otherwise null. */
export function parseReps(text: string): number | null {
	const trimmed = text.trim()
	if (!/^\d+$/.test(trimmed)) return null
	const reps = Number(trimmed)
	if (reps < 1 || reps > MAX_SET_REPS) return null
	return reps
}
