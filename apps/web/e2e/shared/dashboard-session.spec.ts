import { AUTH_ERRORS } from '@my-time/contracts'
import { mockRefreshResponse } from '../auth/login/login.mocks'
import { LOGIN_PATH } from '../auth/login/login-page'
import { mockTimeTrackerWeekly } from '../dashboard/home/home.mocks'
import { HomePage } from '../dashboard/home/home-page'
import {
	mockWorkoutProgress,
	mockWorkoutToday,
} from '../dashboard/workout/workout.mocks'
import { WORKOUT_PATH, WorkoutPage } from '../dashboard/workout/workout-page'
import { API_ME, holdAuth } from '../support/auth.mocks'
import { expect, test } from '../support/dashboard.fixtures'
import { mockFeatureFlags } from '../support/feature-flags.mocks'

test.describe('Dashboard session check', () => {
	test.beforeEach(async ({ page }) => {
		await page.clock.install()
		await mockTimeTrackerWeekly(page)
		await mockWorkoutProgress(page)
	})

	test('navigating within 30 seconds reuses the session check', async ({
		page,
	}) => {
		let checks = 0
		page.on('request', (request) => {
			if (request.url().endsWith('/auth/me')) checks++
		})
		const homePage = new HomePage(page)
		await homePage.goto()
		await homePage.navLink('settings').click()
		await expect(page).toHaveURL(/settings/)
		await homePage.navLink('home').click()
		await expect(homePage.dashboardHome).toBeVisible()
		expect(checks).toBe(1)
	})

	test('a later navigation checks again and signs out an ended session', async ({
		page,
	}) => {
		const homePage = new HomePage(page)
		await homePage.goto()
		await page.route(API_ME, (route) =>
			route.fulfill({
				status: 401,
				contentType: 'application/json',
				body: JSON.stringify(AUTH_ERRORS.UNAUTHORIZED),
			}),
		)
		await mockRefreshResponse(page, 401)
		await page.clock.fastForward('00:31')
		await homePage.navLink('settings').click()
		await expect(page).toHaveURL(LOGIN_PATH)
	})

	test('a flag turned on shows up on a later navigation', async ({ page }) => {
		const homePage = new HomePage(page)
		await homePage.goto()
		await expect(homePage.navLink('home-bank')).toHaveCount(0)
		await mockFeatureFlags(page, ['home-bank'])
		await page.clock.fastForward('00:31')
		await homePage.navLink('settings').click()
		await expect(homePage.navLink('home-bank')).toBeVisible()
	})

	test("a cold load shows the opened page's own skeleton during the check", async ({
		page,
	}) => {
		await mockWorkoutToday(page)
		const auth = await holdAuth(page)
		const workoutPage = new WorkoutPage(page)
		await page.goto(WORKOUT_PATH)
		await expect(workoutPage.pendingSkeleton).toBeVisible()
		await expect(workoutPage.workoutPage).toHaveCount(0)
		auth.release()
		await expect(workoutPage.heroCounter).toBeVisible()
	})
})
