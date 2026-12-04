import { mockTimeTrackerWeekly } from '../home/home.mocks'
import { expect, test } from './workout.fixtures'
import {
	API_WORKOUT_SETS,
	MOCK_SET_1,
	mockWorkoutMutation,
} from './workout.mocks'

test.describe('Rest timer', () => {
	test.beforeEach(async ({ page, workoutPage }) => {
		await mockWorkoutMutation(page, API_WORKOUT_SETS, 'POST', {
			...MOCK_SET_1,
			id: 'new-set',
		})
		await workoutPage.goto()
	})

	test('starts when a set is added', async ({ workoutPage }) => {
		await expect(workoutPage.restTimerDial).toBeHidden()
		await workoutPage.quickAdd(10)
		await expect(workoutPage.restTimerDial).toBeVisible()
	})

	test('keeps running after leaving the page and coming back', async ({
		page,
		workoutPage,
	}) => {
		await mockTimeTrackerWeekly(page)
		await workoutPage.quickAdd(10)
		await expect(workoutPage.restTimerDial).toBeVisible()
		await workoutPage.navLink('home').click()
		await expect(workoutPage.workoutPage).toBeHidden()
		await workoutPage.navLink('workout').click()
		await expect(workoutPage.restTimerDial).toBeVisible()
	})

	test('keeps running after a reload', async ({ page, workoutPage }) => {
		await workoutPage.quickAdd(10)
		await expect(workoutPage.restTimerDial).toBeVisible()
		await page.reload()
		await expect(workoutPage.restTimerDial).toBeVisible()
	})
})
