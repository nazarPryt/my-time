import type { Page } from '@playwright/test'
import { REST_TIMER_STORAGE_KEYS } from '@/features/workout/model/constants'
import { mockLogoutResponse } from '../../auth/logout/logout.mocks'
import { mockTimeTrackerWeekly } from '../home/home.mocks'
import { expect, test } from './workout.fixtures'
import {
	API_WORKOUT_CLEAR_SETS,
	API_WORKOUT_SETS,
	MOCK_SET_1,
	MOCK_TODAY_EMPTY,
	mockWorkoutMutation,
	mockWorkoutToday,
} from './workout.mocks'

const START = new Date('2026-04-14T09:00:00')

async function seedRestStartedAt(page: Page, secondsAgo: number) {
	await page.addInitScript(([key, value]) => localStorage.setItem(key, value), [
		REST_TIMER_STORAGE_KEYS.startedAt,
		String(Date.now() - secondsAgo * 1000),
	] as const)
}

const readSavedRest = (page: Page) =>
	page.evaluate(
		(key) => localStorage.getItem(key),
		REST_TIMER_STORAGE_KEYS.startedAt,
	)

test.describe('Rest timer', () => {
	test.beforeEach(async ({ page }) => {
		await mockWorkoutMutation(page, API_WORKOUT_SETS, 'POST', {
			...MOCK_SET_1,
			id: 'new-set',
		})
	})

	test('starts when a set is added', async ({ workoutPage }) => {
		await workoutPage.goto()
		await expect(workoutPage.restTimerDial).toBeHidden()
		await workoutPage.quickAdd(10)
		await expect(workoutPage.restTimerDial).toBeVisible()
	})

	test('keeps counting after leaving the page and coming back', async ({
		page,
		workoutPage,
	}) => {
		await mockTimeTrackerWeekly(page)
		await page.clock.install({ time: START })
		await workoutPage.goto()
		await page.clock.pauseAt(new Date(START.getTime() + 60_000))
		await workoutPage.quickAdd(10)
		await page.clock.runFor(5_000)
		await expect(workoutPage.restTimerElapsed).toHaveText('0:05')
		await workoutPage.navLink('home').click()
		await expect(workoutPage.workoutPage).toBeHidden()
		await page.clock.runFor(5_000)
		await workoutPage.navLink('workout').click()
		await expect(workoutPage.restTimerElapsed).toHaveText('0:10')
	})

	test('restores a running rest after a reload', async ({
		page,
		workoutPage,
	}) => {
		await seedRestStartedAt(page, 30)
		await workoutPage.goto()
		await expect(workoutPage.restTimerElapsed).toHaveText(/^0:3\d$/)
	})

	test('does not restore a rest from an old workout', async ({
		page,
		workoutPage,
	}) => {
		await seedRestStartedAt(page, 2 * 60 * 60)
		await workoutPage.goto()
		await expect(workoutPage.restTimerDial).toBeHidden()
	})

	test('does not restore a rest that starts in the future', async ({
		page,
		workoutPage,
	}) => {
		await seedRestStartedAt(page, -10 * 60)
		await workoutPage.goto()
		await expect(workoutPage.restTimerDial).toBeHidden()
	})

	test('a set that fails to save cancels its rest', async ({
		page,
		workoutPage,
	}) => {
		await mockWorkoutMutation(
			page,
			API_WORKOUT_SETS,
			'POST',
			{ message: 'Unavailable' },
			503,
		)
		await workoutPage.goto()
		await workoutPage.quickAdd(10)
		await expect(workoutPage.quickAddBtn(10)).toBeEnabled()
		await expect(workoutPage.restTimerDial).toBeHidden()
		expect(await readSavedRest(page)).toBeNull()
	})

	test('resetting the day stops the rest', async ({ page, workoutPage }) => {
		await mockWorkoutMutation(page, API_WORKOUT_CLEAR_SETS, 'DELETE')
		await workoutPage.goto()
		await workoutPage.quickAdd(10)
		await expect(workoutPage.restTimerDial).toBeVisible()
		await mockWorkoutToday(page, MOCK_TODAY_EMPTY)
		await workoutPage.resetDay()
		await expect(workoutPage.setsLogEmpty).toBeVisible()
		await expect(workoutPage.restTimerDial).toBeHidden()
		expect(await readSavedRest(page)).toBeNull()
	})

	test('signing out forgets the rest', async ({ page, workoutPage }) => {
		await mockLogoutResponse(page)
		await workoutPage.goto()
		await workoutPage.quickAdd(10)
		await expect(workoutPage.restTimerDial).toBeVisible()
		await workoutPage.signOutButton.click()
		await workoutPage.confirmDialogConfirmBtn.click()
		await expect(page).toHaveURL(/\/auth\/login/)
		await expect.poll(() => readSavedRest(page)).toBeNull()
	})
})
