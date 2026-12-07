/** The biggest daily goal, to catch a typo like 10000. */
export const MAX_GOAL_REPS = 2000

/** How much the − and + buttons change the goal. */
export const GOAL_STEP = 5

/** Goals one click away in the goal editor. */
export const GOAL_PRESETS = [50, 75, 100, 150, 200] as const

/** A goal typed by hand: a whole number from 1 to MAX_GOAL_REPS, otherwise null. */
export function parseGoal(text: string): number | null {
	const trimmed = text.trim()
	if (!/^\d+$/.test(trimmed)) return null
	const goal = Number(trimmed)
	if (goal < 1 || goal > MAX_GOAL_REPS) return null
	return goal
}

/**
 * The next multiple of GOAL_STEP up or down from `goal`, so 103 steps to 105
 * or 100; never below 1 or above MAX_GOAL_REPS.
 */
export function stepGoal(goal: number, direction: 1 | -1): number {
	const next =
		direction === 1
			? Math.floor(goal / GOAL_STEP) * GOAL_STEP + GOAL_STEP
			: Math.ceil(goal / GOAL_STEP) * GOAL_STEP - GOAL_STEP
	return Math.min(Math.max(next, 1), MAX_GOAL_REPS)
}
