/** Every time-tracker query key starts with `'time-tracker'`. */
export const timeTrackerKeys = {
	weekly: ['time-tracker', 'weekly'] as const,
	/** The running session, as the stream last confirmed it. */
	session: ['time-tracker', 'session'] as const,
	today: ['time-tracker', 'today'] as const,
}
