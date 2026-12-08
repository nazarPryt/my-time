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
		await expect(settingsPage.timeZonePicker).toHaveAttribute(
			'data-time-zone',
			DEVICE,
		)
		await expect(settingsPage.timeZonePicker).toContainText('Tokyo')
		await expect(settingsPage.timeZoneAuto).toBeChecked()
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
		await expect(settingsPage.timeZonePicker).toHaveAttribute(
			'data-time-zone',
			ACCOUNT,
		)
		await expect(settingsPage.timeZoneAuto).not.toBeChecked()
		await expect(settingsPage.timeZoneSuggestion).toContainText(DEVICE)
		await expect(settingsPage.timeZoneSuggestion).toContainText(ACCOUNT)
		expect(saved).toEqual([])

		await settingsPage.timeZoneSuggestionSwitch.click()

		await expect
			.poll(() => saved)
			.toEqual([{ timeZone: DEVICE, timeZoneMode: 'manual' }])
		await expect(settingsPage.timeZonePicker).toHaveAttribute(
			'data-time-zone',
			DEVICE,
		)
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

	test('turning automatic off keeps the timezone, and on takes the device one', async ({
		page,
		settingsPage,
	}) => {
		await mockAuth(page, { ...MOCK_USER, timeZone: DEVICE })
		const saved = await mockTimeZoneUpdate(page)
		await settingsPage.goto()
		await expect(settingsPage.timeZoneAuto).toBeChecked()

		await settingsPage.timeZoneAuto.click()
		await expect
			.poll(() => saved)
			.toEqual([{ timeZone: DEVICE, timeZoneMode: 'manual' }])
		await expect(settingsPage.timeZoneAuto).not.toBeChecked()

		await settingsPage.timeZoneAuto.click()
		await expect
			.poll(() => saved.at(-1))
			.toEqual({ timeZone: DEVICE, timeZoneMode: 'auto' })
		await expect(settingsPage.timeZoneAuto).toBeChecked()
	})

	test('picking a timezone by city turns automatic off', async ({
		page,
		settingsPage,
	}) => {
		await mockAuth(page, { ...MOCK_USER, timeZone: DEVICE })
		const saved = await mockTimeZoneUpdate(page)
		await settingsPage.goto()
		await expect(settingsPage.timeZoneAuto).toBeChecked()

		await settingsPage.timeZonePicker.click()
		await settingsPage.timeZoneSearch.fill('new york')
		await settingsPage.timeZoneOption('America/New_York').click()

		await expect
			.poll(() => saved.at(-1))
			.toEqual({
				timeZone: 'America/New_York',
				timeZoneMode: 'manual',
			})
		await expect(settingsPage.timeZonePicker).toHaveAttribute(
			'data-time-zone',
			'America/New_York',
		)
		await expect(settingsPage.timeZonePicker).toContainText('New York')
		await expect(settingsPage.timeZoneAuto).not.toBeChecked()
	})

	test('searches by GMT offset and lists the device first', async ({
		page,
		settingsPage,
	}) => {
		await mockAuth(page, {
			...MOCK_USER,
			timeZone: ACCOUNT,
			timeZoneMode: 'manual',
		})
		await settingsPage.goto()

		await settingsPage.timeZonePicker.click()
		await expect(settingsPage.timeZoneOption(DEVICE)).toBeVisible()

		await settingsPage.timeZoneSearch.fill('+5:30')
		await expect(settingsPage.timeZoneOption('Asia/Colombo')).toBeVisible()
		await expect(settingsPage.timeZoneOption(ACCOUNT)).toBeHidden()
		await expect(settingsPage.timeZoneOption(DEVICE)).toBeHidden()
	})
})
