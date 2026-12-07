import type { SetResponse } from '@my-time/contracts'
import type { Page } from '@playwright/test'
import { WORKOUT_TEST_IDS } from '@/features/workout/test-ids'
import { expect, test } from './workout.fixtures'
import {
	API_WORKOUT_SETS,
	MOCK_TODAY_EMPTY,
	mockWorkoutToday,
} from './workout.mocks'

/** Saves every POSTed set and returns the requests' bodies. */
async function mockAddSet(page: Page) {
	const bodies: unknown[] = []
	await page.route(API_WORKOUT_SETS, (route) => {
		if (route.request().method() !== 'POST') return route.fallback()
		const body = route.request().postDataJSON() as { reps: number }
		bodies.push(body)
		const saved: SetResponse = {
			id: `typed-${bodies.length}`,
			exerciseType: 'pushups',
			reps: body.reps,
			createdAt: new Date().toISOString(),
		}
		return route.fulfill({
			status: 200,
			contentType: 'application/json',
			body: JSON.stringify(saved),
		})
	})
	return bodies
}

test.describe('Logging any number of reps', () => {
	test.beforeEach(async ({ page, workoutPage }) => {
		await mockWorkoutToday(page, MOCK_TODAY_EMPTY)
		await workoutPage.goto()
	})

	test('the field has a visible label', async ({ workoutPage }) => {
		await expect(workoutPage.workoutPage.getByLabel('Any number')).toBeVisible()
	})

	test('Enter logs the typed number', async ({ page, workoutPage }) => {
		const bodies = await mockAddSet(page)

		await workoutPage.addCustomReps('12')

		await expect(workoutPage.totalReps).toHaveText('12')
		await expect(workoutPage.setRows).toHaveCount(1)
		await expect(
			workoutPage.setRows.first().getByTestId(WORKOUT_TEST_IDS.setReps),
		).toHaveText('+12')
		await expect
			.poll(() => bodies)
			.toEqual([{ exerciseType: 'pushups', reps: 12 }])
	})

	test('the number stays, so the next set is one more click', async ({
		page,
		workoutPage,
	}) => {
		const bodies = await mockAddSet(page)

		await workoutPage.addCustomReps('7')
		await expect(workoutPage.customRepsInput).toHaveValue('7')
		await expect(workoutPage.customRepsSubmit).toBeEnabled()
		await workoutPage.customRepsSubmit.click()

		await expect(workoutPage.totalReps).toHaveText('14')
		await expect(workoutPage.setRows).toHaveCount(2)
		await expect.poll(() => bodies.length).toBe(2)
	})

	for (const typed of ['', '0', '1000', '2.5']) {
		test(`does not save "${typed}"`, async ({ page, workoutPage }) => {
			const bodies = await mockAddSet(page)

			await workoutPage.addCustomReps(typed)

			await expect(workoutPage.customRepsError).toHaveText(
				'Enter a whole number from 1 to 999.',
			)
			await expect(workoutPage.customRepsInput).toHaveAttribute(
				'aria-invalid',
				'true',
			)
			await expect(workoutPage.customRepsInput).toBeFocused()
			await expect(workoutPage.totalReps).toHaveText('0')
			expect(bodies).toEqual([])
		})
	}

	test('typing again clears the message', async ({ workoutPage }) => {
		await workoutPage.addCustomReps('0')
		await expect(workoutPage.customRepsError).toBeVisible()

		await workoutPage.customRepsInput.fill('8')

		await expect(workoutPage.customRepsError).not.toBeVisible()
		await expect(workoutPage.customRepsInput).toHaveAttribute(
			'aria-invalid',
			'false',
		)
	})

	test('Add set is disabled while a set is saving', async ({
		page,
		workoutPage,
	}) => {
		let release!: () => void
		const held = new Promise<void>((resolve) => {
			release = resolve
		})
		await page.route(API_WORKOUT_SETS, async (route) => {
			await held
			await route.fulfill({
				status: 200,
				contentType: 'application/json',
				body: JSON.stringify({
					id: 'slow-set',
					exerciseType: 'pushups',
					reps: 30,
					createdAt: new Date().toISOString(),
				}),
			})
		})

		await workoutPage.addCustomReps('30')

		await expect(workoutPage.customRepsSubmit).toBeDisabled()
		release()
		await expect(workoutPage.customRepsSubmit).toBeEnabled()
		await expect(workoutPage.totalReps).toHaveText('30')
	})
})
