import { MOCK_RESTAURANTS } from '../../home-bank.mocks'
import { expect, test } from './command.fixtures'

test.use({ locale: 'en-US', viewport: { width: 390, height: 844 } })

test.describe('Command Bar on a phone', () => {
	test('docks the bar at the bottom of the screen', async ({ commandPage }) => {
		await commandPage.open()
		const bar = await commandPage.bar.boundingBox()
		expect(bar).not.toBeNull()
		if (!bar) return
		// The bar sits in the last ~80px of the 844px screen, examples above it.
		expect(bar.y + bar.height).toBeGreaterThan(844 - 40)
		expect(bar.y + bar.height).toBeLessThanOrEqual(844)
		const examples = await commandPage.examples.boundingBox()
		expect(examples?.y ?? 0).toBeLessThan(bar.y)

		// Scrolling the page leaves it where it is.
		await commandPage.ledger.scrollIntoViewIfNeeded()
		await commandPage.cheatSheet.scrollIntoViewIfNeeded()
		expect((await commandPage.bar.boundingBox())?.y).toBe(bar.y)
	})

	test('opens the suggestions above the docked bar', async ({
		commandPage,
	}) => {
		await commandPage.open()
		await commandPage.type('8 res')
		await expect(commandPage.suggestion(MOCK_RESTAURANTS.id)).toBeVisible()
		const list = await commandPage.suggestions.boundingBox()
		const bar = await commandPage.bar.boundingBox()
		expect((list?.y ?? 0) + (list?.height ?? 0)).toBeLessThan(bar?.y ?? 0)
		await expect(commandPage.chip('category')).toBeVisible()
	})
})
