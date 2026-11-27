import { API_PREFIX, WORKOUT_ROUTES } from '@my-time/contracts'
import { mockTimeTrackerWeekly } from '../home/home.mocks'
import { HomePage } from '../home/home-page'
import { expect, test } from './workout.fixtures'
import {
	API_WORKOUT_SETS,
	MOCK_SET_1,
	mockWorkoutMutation,
} from './workout.mocks'

const isProgressRead = (url: string) =>
	url.includes(
		`${API_PREFIX}${WORKOUT_ROUTES.prefix}${WORKOUT_ROUTES.progress}`,
	)

test('adding a set reloads the home chart even within 30 seconds', async ({
	page,
	workoutPage,
}) => {
	await mockTimeTrackerWeekly(page)
	await mockWorkoutMutation(page, API_WORKOUT_SETS, 'POST', {
		...MOCK_SET_1,
		id: 'new-set',
	})
	let reads = 0
	page.on('request', (request) => {
		if (isProgressRead(request.url())) reads++
	})
	const homePage = new HomePage(page)
	await homePage.goto()
	await expect(homePage.chartMonthLabel).toBeVisible()
	await homePage.navLink('workout').click()
	await workoutPage.quickAdd(10)
	await expect(workoutPage.quickAddBtn(10)).toBeEnabled()
	const reload = page.waitForRequest((request) => isProgressRead(request.url()))
	await homePage.navLink('home').click()
	await reload
	expect(reads).toBe(2)
})
