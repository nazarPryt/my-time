import type { SetResponse } from '@my-time/contracts'
import type { Page } from '@playwright/test'
import { WORKOUT_TEST_IDS } from '@/features/workout/test-ids'
import { expect, test } from './workout.fixtures'
import {
	API_WORKOUT_SETS,
	MOCK_SET_1,
	MOCK_SET_2,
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

	test('starts at 10 before the first set of the day', async ({
		workoutPage,
	}) => {
		await expect(workoutPage.customRepsInput).toHaveValue('10')
	})

	test("starts at the reps of today's newest set", async ({
		page,
		workoutPage,
	}) => {
		// The newest set comes first, as the API may return them in any order.
		await mockWorkoutToday(page, {
			...MOCK_TODAY_EMPTY,
			sets: [MOCK_SET_2, MOCK_SET_1],
			total: MOCK_SET_1.reps + MOCK_SET_2.reps,
		})
		await workoutPage.goto()

		await expect(workoutPage.customRepsInput).toHaveValue(
			String(MOCK_SET_2.reps),
		)
	})

	test('phones get the numeric keypad', async ({ workoutPage }) => {
		await expect(workoutPage.customRepsInput).toHaveAttribute(
			'inputmode',
			'numeric',
		)
	})

	test('− and + change the number by one, and Add set logs it', async ({
		page,
		workoutPage,
	}) => {
		const bodies = await mockAddSet(page)

		await workoutPage.customRepsStepUp.click()
		await workoutPage.customRepsStepUp.click()
		await workoutPage.customRepsStepUp.click()
		await workoutPage.customRepsStepDown.click()
		await expect(workoutPage.customRepsInput).toHaveValue('12')

		await workoutPage.customRepsSubmit.click()

		await expect(workoutPage.totalReps).toHaveText('12')
		await expect
			.poll(() => bodies)
			.toEqual([{ exerciseType: 'pushups', reps: 12 }])
	})

	test('holding + keeps counting up', async ({ page, workoutPage }) => {
		await workoutPage.customRepsStepUp.hover()
		await page.mouse.down()
		await expect
			.poll(async () => Number(await workoutPage.customRepsInput.inputValue()))
			.toBeGreaterThanOrEqual(15)
		await page.mouse.up()

		// Releasing stops it, and the release adds no extra step.
		const released = await workoutPage.customRepsInput.inputValue()
		await page.waitForTimeout(300)
		await expect(workoutPage.customRepsInput).toHaveValue(released)
	})

	test.describe('on a small phone', () => {
		test.use({ viewport: { width: 320, height: 640 } })

		test('Add set moves under the number, which keeps its room', async ({
			workoutPage,
		}) => {
			const input = await workoutPage.customRepsInput.boundingBox()
			const submit = await workoutPage.customRepsSubmit.boundingBox()

			expect(input?.width ?? 0).toBeGreaterThanOrEqual(60)
			expect(submit?.y ?? 0).toBeGreaterThan(
				(input?.y ?? 0) + (input?.height ?? 0),
			)
		})
	})

	test('on a regular phone the number and Add set share a row', async ({
		page,
		workoutPage,
	}) => {
		await page.setViewportSize({ width: 375, height: 812 })

		const input = await workoutPage.customRepsInput.boundingBox()
		const submit = await workoutPage.customRepsSubmit.boundingBox()

		expect(Math.abs((submit?.y ?? 0) - (input?.y ?? 0))).toBeLessThan(4)
	})

	test('− stops at 1', async ({ workoutPage }) => {
		await workoutPage.customRepsInput.fill('2')

		await workoutPage.customRepsStepDown.click()

		await expect(workoutPage.customRepsInput).toHaveValue('1')
		await expect(workoutPage.customRepsStepDown).toBeDisabled()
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
