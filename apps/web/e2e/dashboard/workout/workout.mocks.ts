import type {
	GoalResponse,
	ProgressResponse,
	SetResponse,
	TodayResponse,
} from '@my-time/contracts'
import { API_PREFIX, WORKOUT_ROUTES } from '@my-time/contracts'
import type { Page } from '@playwright/test'

/** Convert Elysia route params (`:id`) to Playwright glob wildcards (`*`). */
const glob = (route: string) => route.replace(/:[^/]+/g, '*')

const base = `**${API_PREFIX}${WORKOUT_ROUTES.prefix}`

export const API_WORKOUT_TODAY = `${base}${WORKOUT_ROUTES.today}*`
export const API_WORKOUT_SETS = `${base}${WORKOUT_ROUTES.sets}`
export const API_WORKOUT_SET_BY_ID = glob(`${base}${WORKOUT_ROUTES.setById}`)
export const API_WORKOUT_GOAL = `${base}${WORKOUT_ROUTES.goal}`
export const API_WORKOUT_PROGRESS = `${base}${WORKOUT_ROUTES.progress}*`

/** The month of the mocked sets, whose goal the workout page shows. */
export const MOCK_GOAL_MONTH = '2026-04'

/** `month`'s goal, shaped like the API's. */
export function mockGoal(
	targetReps = 100,
	month = MOCK_GOAL_MONTH,
): GoalResponse {
	return { exerciseType: 'pushups', month, targetReps }
}

export const MOCK_SET_1: SetResponse = {
	id: 'set-1',
	exerciseType: 'pushups',
	reps: 10,
	createdAt: '2026-04-14T09:30:00.000Z',
}

export const MOCK_SET_2: SetResponse = {
	id: 'set-2',
	exerciseType: 'pushups',
	reps: 15,
	createdAt: '2026-04-14T10:00:00.000Z',
}

export const MOCK_TODAY_EMPTY: TodayResponse = {
	sets: [],
	goal: mockGoal(),
	total: 0,
}

export const MOCK_TODAY_WITH_SETS: TodayResponse = {
	sets: [MOCK_SET_1, MOCK_SET_2],
	goal: mockGoal(),
	total: 25,
}

function mockDayTotal(index: number): number {
	if (index === 13) return 25
	if (index % 5 === 0) return 110
	if (index % 3 === 0) return 60
	return 0
}

export const MOCK_PROGRESS: ProgressResponse = {
	days: Array.from({ length: 30 }, (_, i) => ({
		date: `2026-04-${String(i + 1).padStart(2, '0')}`,
		total: mockDayTotal(i),
	})),
	goal: mockGoal(),
}

/**
 * Every day of `month` ("2026-12"), with `totals` by day of the month; days
 * not listed are 0. Shaped like the API's answer, which lists every day.
 */
export function progressForMonth(
	month: string,
	totals: Record<number, number>,
	targetReps = 100,
): ProgressResponse {
	const [year, monthNumber] = month.split('-').map(Number)
	const length = new Date(year, monthNumber, 0).getDate()
	return {
		days: Array.from({ length }, (_, i) => ({
			date: `${month}-${String(i + 1).padStart(2, '0')}`,
			total: totals[i + 1] ?? 0,
		})),
		goal: mockGoal(targetReps, month),
	}
}

/** Answers each `/workout/progress` request for the month it asks for. */
export async function mockWorkoutProgressByMonth(
	page: Page,
	totalsFor: (month: string) => Record<number, number>,
	goalFor: (month: string) => number = () => 100,
) {
	await page.unroute(API_WORKOUT_PROGRESS)
	await page.route(API_WORKOUT_PROGRESS, (route) => {
		const query = new URL(route.request().url()).searchParams
		const month = `${query.get('year')}-${String(query.get('month')).padStart(2, '0')}`
		route.fulfill({
			status: 200,
			contentType: 'application/json',
			body: JSON.stringify(
				progressForMonth(month, totalsFor(month), goalFor(month)),
			),
		})
	})
}

export async function mockWorkoutToday(
	page: Page,
	data: TodayResponse = MOCK_TODAY_WITH_SETS,
) {
	await page.route(API_WORKOUT_TODAY, (route) =>
		route.fulfill({
			status: 200,
			contentType: 'application/json',
			body: JSON.stringify(data),
		}),
	)
}

export async function mockWorkoutProgress(
	page: Page,
	data: ProgressResponse = MOCK_PROGRESS,
) {
	await page.route(API_WORKOUT_PROGRESS, (route) =>
		route.fulfill({
			status: 200,
			contentType: 'application/json',
			body: JSON.stringify(data),
		}),
	)
}

export const API_WORKOUT_CLEAR_SETS = `${base}${WORKOUT_ROUTES.sets}*`

export async function mockWorkoutMutation(
	page: Page,
	path: string,
	method: string,
	body: unknown = {},
	status = 200,
) {
	await page.route(path, (route) => {
		if (route.request().method() !== method) return route.fallback()
		return route.fulfill({
			status,
			contentType: 'application/json',
			body: JSON.stringify(body),
		})
	})
}

/** Expose optimistic state before releasing a failed mutation response. */
export async function holdFailedWorkoutMutation(
	page: Page,
	path: string,
	method: string,
) {
	let release!: () => void
	const held = new Promise<void>((resolve) => {
		release = resolve
	})
	await page.route(path, async (route) => {
		if (route.request().method() !== method) return route.fallback()
		await held
		await route.fulfill({
			status: 503,
			contentType: 'application/json',
			body: JSON.stringify({ message: 'Unavailable' }),
		})
	})
	return () => release()
}
