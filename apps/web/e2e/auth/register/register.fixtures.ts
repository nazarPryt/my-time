import { mockTimeTrackerWeekly } from '../../dashboard/home/home.mocks'
import { HomePage } from '../../dashboard/home/home-page'
import { mockWorkoutProgress } from '../../dashboard/workout/workout.mocks'
import { test as base } from '../../support/base.fixtures'
import { mockFeatureFlags } from '../../support/feature-flags.mocks'
import { mockReleasesSeen } from '../../support/releases.mocks'
import {
	MOCK_ACCESS_TOKEN,
	MOCK_LOGIN_SUCCESS,
	mockAuthenticatedAccount,
	mockRefreshResponse,
} from '../login/login.mocks'
import { mockRegisterResponse } from './register.mocks'
import { RegisterPage } from './register-page'

export const test = base.extend<{
	registerPage: RegisterPage
	homePage: HomePage
}>({
	registerPage: async ({ page }, use) => {
		await mockAuthenticatedAccount(page, MOCK_ACCESS_TOKEN)
		await mockRefreshResponse(page, 401)
		await mockRegisterResponse(page, 200, MOCK_LOGIN_SUCCESS)
		await mockTimeTrackerWeekly(page)
		await mockWorkoutProgress(page)
		await mockReleasesSeen(page)
		await mockFeatureFlags(page)
		await use(new RegisterPage(page))
	},
	homePage: async ({ page }, use) => {
		await use(new HomePage(page))
	},
})

export { expect } from '../../support/base.fixtures'
