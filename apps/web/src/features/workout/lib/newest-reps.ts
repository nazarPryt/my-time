/** The reps of the newest of `sets`, or undefined when there are none. */
export function newestReps(
	sets: readonly { reps: number; createdAt: string }[],
): number | undefined {
	let newest: (typeof sets)[number] | undefined
	for (const set of sets) {
		// ISO timestamps in UTC sort as text.
		if (!newest || set.createdAt > newest.createdAt) newest = set
	}
	return newest?.reps
}
