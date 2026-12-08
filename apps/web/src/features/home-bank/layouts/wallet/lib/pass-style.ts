/** Each pass's gradient, by its place in the strip; repeats after the last. */
const PASS_GRADIENTS = [
	'linear-gradient(150deg, oklch(0.55 0.17 300), oklch(0.38 0.16 275))',
	'linear-gradient(150deg, oklch(0.6 0.13 200), oklch(0.4 0.11 230))',
	'linear-gradient(150deg, oklch(0.62 0.15 55), oklch(0.45 0.15 30))',
	'linear-gradient(150deg, oklch(0.58 0.13 160), oklch(0.4 0.1 185))',
	'linear-gradient(150deg, oklch(0.55 0.18 350), oklch(0.4 0.16 330))',
] as const

/** Cancelled passes look switched off. */
export const CANCELLED_PASS =
	'linear-gradient(150deg, oklch(0.4 0.01 260), oklch(0.3 0.01 260))'

export function passBackground(index: number): string {
	return PASS_GRADIENTS[index % PASS_GRADIENTS.length] ?? PASS_GRADIENTS[0]
}
