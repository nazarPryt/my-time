import { z } from 'zod'

/**
 * What an account gets until a device tells us otherwise. It matches the
 * `TZ` production ran with before accounts had their own timezone.
 */
export const DEFAULT_TIME_ZONE = 'Europe/Rome'

/**
 * `auto`: clients keep the account on the device's timezone.
 * `manual`: the user picked one; clients only suggest switching.
 */
export const TimeZoneModeSchema = z.enum(['auto', 'manual'])
export type TimeZoneMode = z.infer<typeof TimeZoneModeSchema>

/**
 * The name `Intl` uses for a timezone, or null when it knows none by that
 * name. Aliases resolve to the name this runtime prefers, so the API stores
 * what its own ICU understands (`Asia/Calcutta` may come back as itself or
 * as `Asia/Kolkata`).
 */
export function canonicalTimeZone(value: string): string | null {
	try {
		return new Intl.DateTimeFormat('en-US', {
			timeZone: value,
		}).resolvedOptions().timeZone
	} catch {
		return null
	}
}

/** Any IANA name `Intl.DateTimeFormat` accepts, aliases included. */
export const TimeZoneSchema = z
	.string()
	.min(1)
	.max(100)
	.refine((value) => canonicalTimeZone(value) !== null, 'Unknown timezone')

/** The timezone that decides "today" for an account, and how it is kept. */
export const AccountTimeZoneSchema = z.object({
	timeZone: z.string(),
	timeZoneMode: TimeZoneModeSchema,
})
export type AccountTimeZone = z.infer<typeof AccountTimeZoneSchema>

export const UpdateTimeZoneRequestSchema = z.object({
	timeZone: TimeZoneSchema,
	timeZoneMode: TimeZoneModeSchema,
})
export type UpdateTimeZoneRequest = z.infer<typeof UpdateTimeZoneRequestSchema>
