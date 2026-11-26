import type { Page } from '@playwright/test'
import { mockFeatureFlags } from '../../support/feature-flags.mocks'
import { mockTimeTrackerWeekly } from '../home/home.mocks'
import { mockWorkoutProgress } from '../workout/workout.mocks'

/** Home Bank has no API yet; a blocked visit lands on home, so mock its charts. */
export async function mockHomeBankNavigation(page: Page) {
	await mockTimeTrackerWeekly(page)
	await mockWorkoutProgress(page)
}

export async function enableHomeBank(page: Page) {
	await mockFeatureFlags(page, ['home-bank'])
}
