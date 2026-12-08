import {
	MOCK_WEEKLY_WITH_SESSIONS,
	mockTimeTrackerWeekly,
} from '../home/home.mocks'
import { HomePage } from '../home/home-page'
import { mockWorkoutProgress } from '../workout/workout.mocks'
import { expect, test } from './time-tracker.fixtures'

test('the home chart reloads after the time tracker sees a new summary', async ({
	page,
	timeTrackerPage,
}) => {
	await mockWorkoutProgress(page)
	await mockTimeTrackerWeekly(page, MOCK_WEEKLY_WITH_SESSIONS)
	let reads = 0
	page.on('request', (request) => {
		if (request.url().includes('/time-tracker/weekly')) reads++
	})
	const homePage = new HomePage(page)
	await homePage.goto()
	await expect(homePage.timeChartSummary).toBeVisible()
	await homePage.navLink('time-tracker').click()
	await expect(timeTrackerPage.statToday).toHaveText('2h')
	// Within the 30 s staleTime: only the invalidation makes it reload.
	const reload = page.waitForRequest('**/time-tracker/weekly')
	await homePage.navLink('home').click()
	await reload
	await expect(homePage.timeChartSummary).toBeVisible()
	expect(reads).toBe(2)
})
