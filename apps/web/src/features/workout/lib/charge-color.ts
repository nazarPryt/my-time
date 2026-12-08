/** Red at no progress, through orange and yellow, to green at the goal. */
const EMPTY_HUE = 25
const FULL_HUE = 145

/** A calendar day's color at a share of the goal (0–1), with the given opacity. */
export function chargeColor(progress: number, alpha: number): string {
	const share = Math.min(Math.max(progress, 0), 1)
	const hue = EMPTY_HUE + (FULL_HUE - EMPTY_HUE) * share
	return `oklch(0.7 0.17 ${hue.toFixed(0)} / ${alpha})`
}
