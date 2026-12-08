import { z } from 'zod'

/** A calendar month, "2026-11". */
export const MonthSchema = z
	.string()
	.regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'Expected a month as YYYY-MM')
export type Month = z.infer<typeof MonthSchema>
