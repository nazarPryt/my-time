export const PG_UNIQUE_VIOLATION = '23505'
export const PG_FOREIGN_KEY_VIOLATION = '23503'

const MAX_CAUSE_DEPTH = 5

/** Drizzle wraps the driver's error, so the Postgres code sits on `cause`. */
export function hasPgErrorCode(error: unknown, code: string): boolean {
	let current = error
	for (let depth = 0; depth < MAX_CAUSE_DEPTH; depth++) {
		if (!(current instanceof Object)) return false
		if ((current as { code?: unknown }).code === code) return true
		current = (current as { cause?: unknown }).cause
	}
	return false
}
