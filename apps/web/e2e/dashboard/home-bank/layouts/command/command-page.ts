import { CommandLocators } from './command.locators'

export class CommandPage extends CommandLocators {
	/** Opens Home Bank on the fixed "today" and waits for the bar. */
	async open() {
		await this.goto()
		await this.bar.waitFor({ state: 'visible' })
	}

	/** Types a line into the bar as a person would. */
	async type(line: string) {
		await this.input.click()
		await this.input.pressSequentially(line)
	}

	async typeAndSave(line: string) {
		await this.type(line)
		await this.input.press('Enter')
	}
}
