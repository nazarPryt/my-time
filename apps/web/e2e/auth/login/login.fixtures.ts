import { mockTimeTrackerWeekly } from '../../dashboard/home/home.mocks'
import { HomePage } from '../../dashboard/home/home-page'
import { mockWorkoutProgress } from '../../dashboard/workout/workout.mocks'
import { test as base } from '../../support/base.fixtures'
import { mockFeatureFlags } from '../../support/feature-flags.mocks'
import { mockReleasesSeen } from '../../support/releases.mocks'
import { mockLogoutResponse } from '../logout/logout.mocks'
import {
	MOCK_LOGIN_SUCCESS,
	mockAuthenticatedAccount,
	mockLoginResponse,
	mockRefreshResponse,
} from './login.mocks'
import { LoginPage } from './login-page'

export const test = base.extend<{ loginPage: LoginPage; homePage: HomePage }>({
	loginPage: async ({ page }, use) => {
		await mockAuthenticatedAccount(page)
		await mockLoginResponse(page, 200, MOCK_LOGIN_SUCCESS)
		await mockRefreshResponse(page, 401)
		await mockLogoutResponse(page)
		await mockTimeTrackerWeekly(page)
		await mockWorkoutProgress(page)
		await mockReleasesSeen(page)
		await mockFeatureFlags(page)
		await use(new LoginPage(page))
	},
	homePage: async ({ page }, use) => {
		await use(new HomePage(page))
	},
})

export { expect } from '../../support/base.fixtures'
