import { DEFAULT_HOME_BANK_LAYOUT } from '@my-time/contracts'
import { mockUserSettings } from '../../../../support/user-settings.mocks'
import { SettingsPage } from '../../../settings/settings-page'
import { enableHomeBank } from '../../home-bank.mocks'
import { expect, test } from './command.fixtures'
import { CommandPage } from './command-page'

test('picking Command Bar in Settings shows it on Home Bank', async ({
	page,
	homeBankPage: _,
}) => {
	await enableHomeBank(page)
	const patches = await mockUserSettings(page, {
		homeBank: { layout: DEFAULT_HOME_BANK_LAYOUT },
	})
	const settings = new SettingsPage(page)
	await settings.goto()
	await settings.homeBankLayout('command').check({ force: true })
	await expect(settings.homeBankLayout('command')).toBeChecked()
	await expect.poll(() => patches.length).toBe(1)
	expect(patches[0]?.postDataJSON()).toEqual({
		homeBank: { layout: 'command' },
	})

	const commandPage = new CommandPage(page)
	await commandPage.navLink('home-bank').click()
	await expect(commandPage.layout).toBeVisible()
	await expect(commandPage.input).toBeVisible()
})
