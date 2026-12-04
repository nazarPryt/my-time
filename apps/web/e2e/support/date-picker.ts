import { expect, type Locator, type Page } from '@playwright/test'

export async function pickDay(page: Page, trigger: Locator, day: string) {
	await trigger.click()
	const picker = page.locator('[data-slot="date-picker"]')
	const target = day.slice(0, 7)
	for (let i = 0; i < 36; i++) {
		const month = await picker.getAttribute('data-month')
		if (month === null || month === target) break
		const direction = month < target ? 'Next month' : 'Previous month'
		await picker.getByRole('button', { name: direction }).click()
		await expect(picker).not.toHaveAttribute('data-month', month)
	}
	await expect(picker).toHaveAttribute('data-month', target)
	await picker.locator(`[data-day="${day}"]`).click()
	await expect(picker).toBeHidden()
}
