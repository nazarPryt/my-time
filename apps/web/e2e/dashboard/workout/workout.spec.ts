import { AUTH_ERRORS } from '@my-time/contracts'
import { WORKOUT_TEST_IDS } from '@/features/workout/test-ids'
import { mockRefreshResponse } from '../../auth/login/login.mocks'
import { LOGIN_PATH } from '../../auth/login/login-page'
import { API_ME } from '../../support/auth.mocks'
import { expect, test } from './workout.fixtures'
import {
	API_WORKOUT_GOAL,
	API_WORKOUT_SET_BY_ID,
	API_WORKOUT_SETS,
	API_WORKOUT_TODAY,
	MOCK_TODAY_EMPTY,
	mockGoal,
	mockWorkoutToday,
} from './workout.mocks'
import { WORKOUT_PATH } from './workout-page'

test.describe('Workout page', () => {
	// ─── Page Load ──────────────────────────────────────────────────────────────

	test.describe('Initial load', () => {
		test.beforeEach(async ({ workoutPage }) => {
			await workoutPage.goto()
		})

		test('shows the workout header', async ({ workoutPage }) => {
			await expect(workoutPage.header).toBeVisible()
			await expect(workoutPage.header).toContainText('Workout')
		})

		test("shows today's date in the header", async ({ workoutPage }) => {
			await expect(workoutPage.dateLabel).toBeVisible()
			// date-fns formats as "EEEE, MMMM d" e.g. "Monday, April 14"
			await expect(workoutPage.dateLabel).toHaveText(
				/[A-Z][a-z]+, [A-Z][a-z]+ \d+/,
			)
		})

		test('shows total reps from API response', async ({ workoutPage }) => {
			await expect(workoutPage.totalReps).toHaveText('25')
		})

		test('shows progress bar', async ({ workoutPage }) => {
			await expect(workoutPage.progressBarFill).toBeVisible()
		})

		test('shows reps remaining toward goal', async ({ workoutPage }) => {
			await expect(workoutPage.repsLeft).toHaveText('75 left')
		})

		test('shows current goal on the goal button', async ({ workoutPage }) => {
			await expect(workoutPage.goalDisplayBtn).toContainText('100')
		})

		test('shows all four quick-add buttons', async ({ workoutPage }) => {
			for (const n of [5, 10, 15, 20]) {
				await expect(workoutPage.quickAddBtn(n)).toBeVisible()
			}
		})

		test('shows sets list with correct count', async ({ workoutPage }) => {
			await expect(workoutPage.setsLog).toBeVisible()
			await expect(workoutPage.setsCount).toContainText('Sets · 2')
		})

		test('shows each set row with reps and time', async ({ workoutPage }) => {
			const rows = workoutPage.setRows
			await expect(rows).toHaveCount(2)

			// Rows are reversed (newest first) — MOCK_SET_2 is at index 0
			await expect(
				rows.nth(0).getByTestId(WORKOUT_TEST_IDS.setReps),
			).toHaveText('+15')
			await expect(
				rows.nth(1).getByTestId(WORKOUT_TEST_IDS.setReps),
			).toHaveText('+10')
		})
	})

	// ─── Empty State ─────────────────────────────────────────────────────────────

	test.describe('Empty state (no sets today)', () => {
		test('shows empty placeholder when no sets exist', async ({
			page,
			workoutPage,
		}) => {
			await mockWorkoutToday(page, MOCK_TODAY_EMPTY)
			await workoutPage.goto()

			await expect(workoutPage.setsLogEmpty).toBeVisible()
			await expect(workoutPage.setsLogEmpty).toContainText('No sets yet')
			await expect(workoutPage.totalReps).toHaveText('0')
		})
	})

	// ─── Quick Add ───────────────────────────────────────────────────────────────

	test.describe('Quick-add buttons', () => {
		test.beforeEach(async ({ page, workoutPage }) => {
			// Re-mock today as empty so each add is clearly observable
			await mockWorkoutToday(page, MOCK_TODAY_EMPTY)
			await workoutPage.goto()
		})

		for (const reps of [5, 10, 15, 20] as const) {
			test(`clicking +${reps} adds ${reps} reps optimistically`, async ({
				page,
				workoutPage,
			}) => {
				const newSet = {
					id: `new-set-${reps}`,
					exerciseType: 'pushups',
					reps,
					createdAt: new Date().toISOString(),
				}

				await page.route(API_WORKOUT_SETS, (route) => {
					if (route.request().method() === 'POST') {
						route.fulfill({
							status: 200,
							contentType: 'application/json',
							body: JSON.stringify(newSet),
						})
					} else {
						route.fallback()
					}
				})

				await workoutPage.quickAddBtn(reps).click()

				// Optimistic update: total reps increases immediately
				await expect(workoutPage.totalReps).toHaveText(String(reps))

				// A set row appears in the log
				await expect(workoutPage.setRows).toHaveCount(1)
				await expect(
					workoutPage.setRows.first().getByTestId(WORKOUT_TEST_IDS.setReps),
				).toHaveText(`+${reps}`)
			})
		}

		test('quick-add buttons are disabled while submitting', async ({
			page,
			workoutPage,
		}) => {
			// Delay the API response to observe the disabled state
			await page.route(API_WORKOUT_SETS, async (route) => {
				await new Promise((r) => setTimeout(r, 300))
				await route.fulfill({
					status: 200,
					contentType: 'application/json',
					body: JSON.stringify({
						id: 'slow-set',
						exerciseType: 'pushups',
						reps: 10,
						createdAt: new Date().toISOString(),
					}),
				})
			})

			await workoutPage.quickAddBtn(10).click()

			// During inflight request the buttons should be disabled
			await expect(workoutPage.quickAddBtn(5)).toBeDisabled()
			await expect(workoutPage.quickAddBtn(20)).toBeDisabled()
		})
	})

	// ─── Delete Set ──────────────────────────────────────────────────────────────

	test.describe('Delete set', () => {
		test.beforeEach(async ({ workoutPage }) => {
			await workoutPage.goto()
		})

		test('shows confirm dialog when delete is clicked', async ({
			workoutPage,
		}) => {
			const firstRow = workoutPage.setRows.first()
			await firstRow.getByTestId(WORKOUT_TEST_IDS.deleteSetTrigger).click()

			await expect(workoutPage.confirmDialog).toBeVisible()
			await expect(workoutPage.confirmDialog).toContainText('Remove this set?')
		})

		test('cancel closes dialog without deleting', async ({ workoutPage }) => {
			const firstRow = workoutPage.setRows.first()
			await firstRow.getByTestId(WORKOUT_TEST_IDS.deleteSetTrigger).click()

			await workoutPage.confirmDialogCancelBtn.click()

			await expect(workoutPage.confirmDialog).not.toBeVisible()
			await expect(workoutPage.setRows).toHaveCount(2)
		})

		test('confirm removes the set from the list', async ({
			page,
			workoutPage,
		}) => {
			await page.route(API_WORKOUT_SET_BY_ID, (route) => {
				if (route.request().method() === 'DELETE') {
					route.fulfill({
						status: 200,
						contentType: 'application/json',
						body: '{}',
					})
				} else {
					route.fallback()
				}
			})

			const firstRow = workoutPage.setRows.first()
			await firstRow.getByTestId(WORKOUT_TEST_IDS.deleteSetTrigger).click()
			await workoutPage.confirmDialogConfirmBtn.click()

			// Optimistic removal: row disappears immediately
			await expect(workoutPage.setRows).toHaveCount(1)
		})

		test('shows reps info in the delete confirmation', async ({
			workoutPage,
		}) => {
			const firstRow = workoutPage.setRows.first()
			// Newest-first: MOCK_SET_2 (+15 reps) is at index 0
			await firstRow.getByTestId(WORKOUT_TEST_IDS.deleteSetTrigger).click()

			await expect(workoutPage.confirmDialog).toContainText('+15 reps')
		})
	})

	// ─── Reset Day ───────────────────────────────────────────────────────────────

	test.describe('Reset day', () => {
		test.beforeEach(async ({ workoutPage }) => {
			await workoutPage.goto()
		})

		test('shows confirm dialog when Reset day is clicked', async ({
			workoutPage,
		}) => {
			await workoutPage.resetDayTrigger.click()

			await expect(workoutPage.confirmDialog).toBeVisible()
			await expect(workoutPage.confirmDialog).toContainText(
				"Reset today's sets?",
			)
		})

		test('cancel closes dialog without resetting', async ({ workoutPage }) => {
			await workoutPage.resetDayTrigger.click()
			await workoutPage.confirmDialogCancelBtn.click()

			await expect(workoutPage.confirmDialog).not.toBeVisible()
			await expect(workoutPage.setsLog).toBeVisible()
		})

		test('confirm clears all sets and re-fetches today', async ({
			page,
			workoutPage,
		}) => {
			let clearedExercise: string | null = null
			await page.route(`${API_WORKOUT_SETS}?*`, (route) => {
				if (route.request().method() !== 'DELETE') return route.fallback()
				clearedExercise = new URL(route.request().url()).searchParams.get(
					'exerciseType',
				)
				return route.fulfill({
					status: 200,
					contentType: 'application/json',
					body: '{}',
				})
			})

			// After reset, the store re-fetches today — return empty state
			await page.unroute(API_WORKOUT_TODAY)
			await mockWorkoutToday(page, MOCK_TODAY_EMPTY)

			await workoutPage.resetDayTrigger.click()
			await workoutPage.confirmDialogConfirmBtn.click()

			await expect(workoutPage.setsLogEmpty).toBeVisible()
			await expect(workoutPage.totalReps).toHaveText('0')
			expect(clearedExercise).toBe('pushups')
		})

		test('confirm dialog shows the set count', async ({ workoutPage }) => {
			await workoutPage.resetDayTrigger.click()

			await expect(workoutPage.confirmDialog).toContainText('2 sets')
		})
	})

	// ─── Goal Editing ────────────────────────────────────────────────────────────

	test.describe('Goal editing', () => {
		test.beforeEach(async ({ workoutPage }) => {
			await workoutPage.goto()
		})

		test('displays current goal on the goal button', async ({
			workoutPage,
		}) => {
			await expect(workoutPage.goalDisplayBtn).toContainText('100')
		})

		test('names the month the goal is for', async ({ workoutPage }) => {
			await expect(workoutPage.goalDisplayBtn).toHaveText('April goal 100')

			await workoutPage.goalDisplayBtn.click()

			await expect(workoutPage.goalInput).toBeFocused()
			await expect(workoutPage.goalInput).toHaveAccessibleName(
				'Daily goal for April',
			)
			await expect(workoutPage.goalForm).toContainText(
				'March and earlier keep their own goals',
			)
		})

		test.describe('on a narrow screen', () => {
			test.use({ viewport: { width: 360, height: 640 } })

			test('opens as a sheet from the bottom and saves from there', async ({
				page,
				workoutPage,
			}) => {
				await page.route(API_WORKOUT_GOAL, (route) =>
					route.fulfill({
						status: 200,
						contentType: 'application/json',
						body: JSON.stringify(mockGoal(120)),
					}),
				)

				await workoutPage.goalDisplayBtn.click()

				await expect(workoutPage.goalSheet).toBeVisible()
				await expect(workoutPage.goalSheet).toHaveAccessibleName(
					'Daily goal for April',
				)
				// Once it has slid in, it rests on the bottom edge.
				await expect
					.poll(async () => {
						const sheet = await workoutPage.goalSheet.boundingBox()
						return Math.round((sheet?.y ?? 0) + (sheet?.height ?? 0))
					})
					.toBe(640)

				await workoutPage.goalPreset(150).click()
				await workoutPage.goalStepDown.click()
				await workoutPage.goalStepDown.click()
				await workoutPage.goalSetBtn.click()

				await expect(workoutPage.goalSheet).not.toBeVisible()
				await expect(workoutPage.goalDisplayBtn).toContainText('140')
			})
		})

		test.describe('on a touch screen', () => {
			test.use({ hasTouch: true, isMobile: true })

			test('opens without bringing up the keyboard', async ({
				workoutPage,
			}) => {
				await workoutPage.goalDisplayBtn.tap()

				await expect(workoutPage.goalStepDown).toBeFocused()
				await expect(workoutPage.goalInput).not.toBeFocused()
			})
		})

		test('clicking the goal button opens the goal editor', async ({
			workoutPage,
		}) => {
			await workoutPage.goalDisplayBtn.click()

			await expect(workoutPage.goalForm).toBeVisible()
			await expect(workoutPage.goalSetBtn).toBeVisible()
			await expect(workoutPage.goalDisplayBtn).toHaveAttribute(
				'aria-expanded',
				'true',
			)
		})

		test('input is pre-filled with current goal when editing starts', async ({
			workoutPage,
		}) => {
			await workoutPage.goalDisplayBtn.click()

			await expect(workoutPage.goalInput).toHaveValue('100')
		})

		test('typing replaces the current goal', async ({ page, workoutPage }) => {
			await workoutPage.goalDisplayBtn.click()
			await expect(workoutPage.goalInput).toBeFocused()

			await page.keyboard.type('135')

			await expect(workoutPage.goalInput).toHaveValue('135')
		})

		test('− and + step the goal by 5', async ({ workoutPage }) => {
			await workoutPage.goalDisplayBtn.click()

			await workoutPage.goalStepUp.click()
			await expect(workoutPage.goalInput).toHaveValue('105')

			await workoutPage.goalStepDown.click()
			await workoutPage.goalStepDown.click()
			await expect(workoutPage.goalInput).toHaveValue('95')
		})

		test('a preset fills in the goal', async ({ workoutPage }) => {
			await workoutPage.goalDisplayBtn.click()
			await expect(workoutPage.goalPreset(100)).toHaveAttribute(
				'aria-pressed',
				'true',
			)

			await workoutPage.goalPreset(150).click()

			await expect(workoutPage.goalInput).toHaveValue('150')
			await expect(workoutPage.goalPreset(150)).toHaveAttribute(
				'aria-pressed',
				'true',
			)
			await expect(workoutPage.goalPreset(100)).toHaveAttribute(
				'aria-pressed',
				'false',
			)
		})

		test('pressing Enter saves the new goal', async ({ page, workoutPage }) => {
			await page.route(API_WORKOUT_GOAL, (route) =>
				route.fulfill({
					status: 200,
					contentType: 'application/json',
					body: JSON.stringify(mockGoal(150)),
				}),
			)

			await workoutPage.goalDisplayBtn.click()
			await workoutPage.goalInput.fill('150')
			await workoutPage.goalInput.press('Enter')

			await expect(workoutPage.goalDisplayBtn).toBeVisible()
			await expect(workoutPage.goalDisplayBtn).toContainText('150')
		})

		test('clicking Save goal saves the new goal', async ({
			page,
			workoutPage,
		}) => {
			await page.route(API_WORKOUT_GOAL, (route) =>
				route.fulfill({
					status: 200,
					contentType: 'application/json',
					body: JSON.stringify(mockGoal(200)),
				}),
			)

			await workoutPage.goalDisplayBtn.click()
			await workoutPage.goalInput.fill('200')
			await workoutPage.goalSetBtn.click()

			await expect(workoutPage.goalDisplayBtn).toBeVisible()
			await expect(workoutPage.goalDisplayBtn).toContainText('200')
		})

		test('pressing Escape cancels editing without saving', async ({
			workoutPage,
		}) => {
			await workoutPage.goalDisplayBtn.click()
			await workoutPage.goalInput.fill('999')
			await workoutPage.goalInput.press('Escape')

			await expect(workoutPage.goalDisplayBtn).toBeVisible()
			await expect(workoutPage.goalDisplayBtn).toContainText('100')
			await expect(workoutPage.goalInput).not.toBeVisible()
		})

		test('Cancel closes the editor without saving', async ({
			page,
			workoutPage,
		}) => {
			let goalApiCalled = false
			await page.route(API_WORKOUT_GOAL, (route) => {
				goalApiCalled = true
				route.fallback()
			})

			await workoutPage.goalDisplayBtn.click()
			await workoutPage.goalInput.fill('999')
			await workoutPage.goalForm.getByRole('button', { name: 'Cancel' }).click()

			await expect(workoutPage.goalForm).not.toBeVisible()
			await expect(workoutPage.goalDisplayBtn).toContainText('100')
			expect(goalApiCalled).toBe(false)
		})

		test('an invalid goal shows an error instead of saving', async ({
			page,
			workoutPage,
		}) => {
			let goalApiCalled = false
			await page.route(API_WORKOUT_GOAL, (route) => {
				goalApiCalled = true
				route.fallback()
			})

			await workoutPage.goalDisplayBtn.click()
			await workoutPage.goalInput.fill('0')
			await workoutPage.goalInput.press('Enter')

			await expect(workoutPage.goalError).toHaveText(
				'Enter a whole number from 1 to 2000.',
			)
			await expect(workoutPage.goalInput).toHaveAttribute(
				'aria-invalid',
				'true',
			)
			await expect(workoutPage.goalForm).toBeVisible()

			await workoutPage.goalInput.fill('80')
			await expect(workoutPage.goalError).not.toBeVisible()

			await workoutPage.goalInput.press('Escape')
			await expect(workoutPage.goalDisplayBtn).toContainText('100')
			expect(goalApiCalled).toBe(false)
		})

		test('shows "Goal reached" when total meets or exceeds goal', async ({
			page,
			workoutPage,
		}) => {
			// total = 25, let's set goal to 20 so it's already reached
			await mockWorkoutToday(page, {
				sets: [],
				goal: mockGoal(20),
				total: 25,
			})
			await workoutPage.goto()

			await expect(workoutPage.goalReached).toBeVisible()
			await expect(workoutPage.goalReached).toContainText('Goal reached')
			await expect(workoutPage.repsLeft).not.toBeVisible()
		})
	})

	// ─── Auth Redirect ───────────────────────────────────────────────────────────

	test.describe('Auth redirect', () => {
		test('unauthenticated access redirects to login', async ({ page }) => {
			await page.unroute(API_ME)
			await page.route(API_ME, (route) =>
				route.fulfill({
					status: 401,
					contentType: 'application/json',
					body: JSON.stringify(AUTH_ERRORS.UNAUTHORIZED),
				}),
			)
			await mockRefreshResponse(page, 401)

			await page.goto(WORKOUT_PATH)
			await expect(page).toHaveURL(LOGIN_PATH)
		})
	})
})
