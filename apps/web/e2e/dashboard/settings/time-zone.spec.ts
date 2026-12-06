import { MOCK_USER, mockAuth } from '../../support/auth.mocks'
import { mockTimeZoneUpdate } from '../../support/user-settings.mocks'
import { expect, test } from './settings.fixtures'

// The browser is pinned to Tokyo; the account says otherwise.
const DEVICE = 'Asia/Tokyo'
const ACCOUNT = 'Europe/Rome'

test.use({ timezoneId: DEVICE })

test.describe('Settings: timezone', () => {
	test('auto mode moves the account to the device timezone on load', async ({
		page,
		settingsPage,
	}) => {
		await mockAuth(page, { ...MOCK_USER, timeZone: ACCOUNT })
		const saved = await mockTimeZoneUpdate(page)

		await settingsPage.goto()

		await expect
			.poll(() => saved)
			.toEqual([{ timeZone: DEVICE, timeZoneMode: 'auto' }])
		await expect(settingsPage.timeZonePicker).toHaveValue(DEVICE)
		await expect(settingsPage.timeZonePicker).toBeDisabled()
		await expect(settingsPage.timeZoneMode('auto')).toHaveAttribute(
			'aria-pressed',
			'true',
		)
		await expect(settingsPage.timeZoneSuggestion).toBeHidden()
	})

	test('manual mode keeps the account and offers to switch', async ({
		page,
		settingsPage,
	}) => {
		await mockAuth(page, {
			...MOCK_USER,
			timeZone: ACCOUNT,
			timeZoneMode: 'manual',
		})
		const saved = await mockTimeZoneUpdate(page)

		await settingsPage.goto()
		await expect(settingsPage.timeZonePicker).toHaveValue(ACCOUNT)
		await expect(settingsPage.timeZoneSuggestion).toContainText(DEVICE)
		await expect(settingsPage.timeZoneSuggestion).toContainText(ACCOUNT)
		expect(saved).toEqual([])

		await settingsPage.timeZoneSuggestionSwitch.click()

		await expect
			.poll(() => saved)
			.toEqual([{ timeZone: DEVICE, timeZoneMode: 'manual' }])
		await expect(settingsPage.timeZonePicker).toHaveValue(DEVICE)
		await expect(settingsPage.timeZoneSuggestion).toBeHidden()
	})

	test('a dismissed suggestion stays dismissed after a reload', async ({
		page,
		settingsPage,
	}) => {
		await mockAuth(page, {
			...MOCK_USER,
			timeZone: ACCOUNT,
			timeZoneMode: 'manual',
		})
		await settingsPage.goto()

		await settingsPage.timeZoneSuggestionDismiss.click()
		await expect(settingsPage.timeZoneSuggestion).toBeHidden()
		await page.reload()
		await expect(settingsPage.settings).toBeVisible()
		await expect(settingsPage.timeZoneSuggestion).toBeHidden()
	})

	test('picks a timezone by search, which turns on manual mode', async ({
		page,
		settingsPage,
	}) => {
		await mockAuth(page, { ...MOCK_USER, timeZone: DEVICE })
		const saved = await mockTimeZoneUpdate(page)
		await settingsPage.goto()

		await settingsPage.timeZoneMode('manual').click()
		await expect
			.poll(() => saved)
			.toEqual([{ timeZone: DEVICE, timeZoneMode: 'manual' }])
		await expect(settingsPage.timeZonePicker).toBeEnabled()

		await settingsPage.timeZonePicker.fill('New_York')
		await settingsPage.timeZoneOption('America/New_York').click()

		await expect
			.poll(() => saved.at(-1))
			.toEqual({
				timeZone: 'America/New_York',
				timeZoneMode: 'manual',
			})
		await expect(settingsPage.timeZonePicker).toHaveValue('America/New_York')
	})
})
