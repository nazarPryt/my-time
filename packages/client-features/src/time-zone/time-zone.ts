import { TZDate, tzName, tzOffset } from '@date-fns/tz'
import { addDays, format } from 'date-fns'

// "Today" on a client is the account's day (`/auth/me` → `timeZone`), not
// the device's: the API decides days the same way.

/** The device's IANA timezone. */
export function deviceTimeZone(): string {
	return Intl.DateTimeFormat().resolvedOptions().timeZone
}

/** `instant` on a clock in `timeZone`: format it or read its date parts. */
export function inTimeZone(instant: Date, timeZone: string): Date {
	return new TZDate(instant, timeZone)
}

/** "yyyy-MM-dd" of today in `timeZone`. */
export function todayIn(timeZone: string, now: Date = new Date()): string {
	return format(inTimeZone(now, timeZone), 'yyyy-MM-dd')
}

/** "yyyy-MM" of the current month in `timeZone`. */
export function monthIn(timeZone: string, now: Date = new Date()): string {
	return format(inTimeZone(now, timeZone), 'yyyy-MM')
}

const SAMPLE_DAYS = 14
const SAMPLES = 27 // a year and two weeks

/**
 * Whether two names give the same days: same UTC offset all through the
 * next year. Aliases (`Asia/Calcutta`, `Asia/Kolkata`) count as one, which
 * runtimes don't agree on by name, and so do zones that share every rule
 * (Rome and Paris); either way the account's days would not change.
 */
export function sameTimeZone(
	a: string,
	b: string,
	now: Date = new Date(),
): boolean {
	if (a === b) return true
	for (let i = 0; i < SAMPLES; i++) {
		const at = addDays(now, i * SAMPLE_DAYS)
		if (tzOffset(a, at) !== tzOffset(b, at)) return false
	}
	return true
}

/** "GMT+1", "GMT-3:30", "GMT" for `timeZone` at `now`. */
export function gmtOffsetLabel(
	timeZone: string,
	now: Date = new Date(),
): string {
	const minutes = tzOffset(timeZone, now)
	if (minutes === 0) return 'GMT'
	const sign = minutes > 0 ? '+' : '-'
	const hours = Math.floor(Math.abs(minutes) / 60)
	const rest = Math.abs(minutes) % 60
	return `GMT${sign}${hours}${rest ? `:${String(rest).padStart(2, '0')}` : ''}`
}

/**
 * Every timezone this runtime knows, sorted, plus `extra` names it lists
 * only as aliases (a device or account timezone must always be choosable).
 */
export function timeZoneNames(extra: string[] = []): string[] {
	const names = new Set(Intl.supportedValuesOf('timeZone'))
	for (const name of extra) if (name) names.add(name)
	return [...names].sort((a, b) => a.localeCompare(b))
}

/** A timezone as people read it: "Buenos Aires", not "America/Argentina/Buenos_Aires". */
export type TimeZoneInfo = {
	/** IANA name, the value saved on the account. */
	name: string
	/** Last part of the name: "Buenos Aires", "New York", "UTC". */
	city: string
	/** The parts before it: "America · Argentina" ("" for UTC). */
	region: string
	/** "Central European Time"; "" when the runtime knows only an offset. */
	description: string
	/** "GMT+1" at `now`. */
	offset: string
	/** Minutes ahead of UTC at `now`. */
	offsetMinutes: number
	/** Abbreviation people may type ("EST"), when the runtime has one. */
	abbreviation: string
}

const OFFSET_ONLY = /^GMT([+-]|$)/

function zoneDescription(name: string, now: Date): string {
	for (const format of ['longGeneric', 'long'] as const) {
		const label = tzName(name, now, format)
		if (!OFFSET_ONLY.test(label)) return label
	}
	return ''
}

export function describeTimeZone(
	name: string,
	now: Date = new Date(),
): TimeZoneInfo {
	const parts = name.split('/').map((part) => part.replaceAll('_', ' '))
	const short = tzName(name, now, 'short')
	return {
		name,
		city: parts.at(-1) ?? name,
		region: parts.slice(0, -1).join(' · '),
		description: zoneDescription(name, now),
		offset: gmtOffsetLabel(name, now),
		offsetMinutes: tzOffset(name, now),
		abbreviation: OFFSET_ONLY.test(short) ? '' : short,
	}
}

/** `names` described and ordered west to east, then by city. */
export function describeTimeZones(
	names: string[],
	now: Date = new Date(),
): TimeZoneInfo[] {
	return names
		.map((name) => describeTimeZone(name, now))
		.sort(
			(a, b) =>
				a.offsetMinutes - b.offsetMinutes || a.city.localeCompare(b.city),
		)
}

// "+1", "-3:30", "gmt+5", "UTC +0530"
const OFFSET_QUERY = /^(?:gmt|utc)?\s*([+-])\s*(\d{1,2})(?::?(\d{2}))?$/

/**
 * Whether a search matches the zone. An offset ("+1", "GMT-3:30") matches
 * that exact offset; anything else matches city, region, IANA name,
 * description ("pacific time") or abbreviation ("est"), word by word.
 */
export function matchesTimeZone(zone: TimeZoneInfo, query: string): boolean {
	const q = query.trim().toLowerCase()
	if (!q) return true

	const offset = OFFSET_QUERY.exec(q)
	if (offset) {
		const [, sign, hours, minutes = '0'] = offset
		const total = Number(hours) * 60 + Number(minutes)
		return zone.offsetMinutes === (sign === '-' ? -total : total)
	}

	const haystack = [
		zone.name,
		zone.city,
		zone.region,
		zone.description,
		zone.abbreviation,
		zone.offset,
	]
		.join(' ')
		.toLowerCase()
	return q
		.replaceAll('_', ' ')
		.split(/\s+/)
		.every((word) => haystack.includes(word))
}
