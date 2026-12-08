import { AUTH_ERRORS } from '@my-time/contracts'
import { DASHBOARD_PATH } from '../../dashboard/home/home-page'
import { readAccessToken } from '../../support/access-token'
import { HOST_TIME_ZONE, MOCK_USER } from '../../support/auth.mocks'
import { translatePage } from '../../support/translate-page'
import { MOCK_ACCESS_TOKEN, MOCK_LOGIN_SUCCESS } from '../login/login.mocks'
import { LOGIN_PATH } from '../login/login-page'
import { expect, test } from './register.fixtures'
import { API_REGISTER, mockRegisterResponse } from './register.mocks'

test.describe('Register page', () => {
	test.beforeEach(async ({ registerPage }) => {
		await registerPage.goto()
	})

	test('shows register form', async ({ registerPage }) => {
		await expect(registerPage.registerForm).toBeVisible()
		await expect(registerPage.registerName).toBeVisible()
		await expect(registerPage.registerEmail).toBeVisible()
		await expect(registerPage.registerPassword).toBeVisible()
		await expect(registerPage.registerSubmit).toBeVisible()
	})

	test('shows validation errors on empty submit', async ({ registerPage }) => {
		await registerPage.registerSubmit.click()
		await expect(registerPage.registerNameError).toBeVisible()
		await expect(registerPage.registerEmailError).toBeVisible()
		await expect(registerPage.registerPasswordError).toBeVisible()
	})

	test('shows error message when email is already taken', async ({
		page,
		registerPage,
	}) => {
		await mockRegisterResponse(page, 409, AUTH_ERRORS.EMAIL_TAKEN)
		await registerPage.fill('Test User', 'taken@example.com', 'password123')
		await registerPage.registerSubmit.click()
		await expect(registerPage.registerEmailError).toHaveText(
			AUTH_ERRORS.EMAIL_TAKEN.message,
		)
	})

	test('shows fallback error on unexpected server error', async ({
		page,
		registerPage,
	}) => {
		await mockRegisterResponse(page, 500, { message: 'Internal server error' })
		await registerPage.fill('Test User', 'test@example.com', 'password123')
		await registerPage.registerSubmit.click()
		await expect(registerPage.registerEmailError).toHaveText(
			AUTH_ERRORS.FALLBACK_MESSAGE.message,
		)
	})

	// Google Translate swaps React's text nodes for <font>; the submit
	// button's label → spinner swap used to crash the whole app.
	test('still works after the browser translates the page', async ({
		page,
		registerPage,
	}) => {
		await mockRegisterResponse(page, 409, AUTH_ERRORS.EMAIL_TAKEN)
		expect(await translatePage(page)).toBeGreaterThan(0)
		await registerPage.fill('Test User', 'taken@example.com', 'password123')
		await registerPage.registerSubmit.click()
		await expect(registerPage.registerEmailError).toHaveText(
			AUTH_ERRORS.EMAIL_TAKEN.message,
		)
		await expect(registerPage.registerSubmit).toBeEnabled()
		await expect(registerPage.registerForm).toBeVisible()
	})

	test('has a link to login page', async ({ page, registerPage }) => {
		await registerPage.registerLoginLink.click()
		await expect(page).toHaveURL(LOGIN_PATH)
	})

	test('registers, authenticates the dashboard and preserves the token on reload', async ({
		page,
		registerPage,
		homePage,
	}) => {
		await registerPage.fill(MOCK_USER.name, MOCK_USER.email, 'password123')
		const submitted = page.waitForRequest(API_REGISTER)
		await registerPage.submit()
		const request = await submitted
		expect(request.method()).toBe('POST')
		expect(request.postDataJSON()).toEqual({
			name: MOCK_USER.name,
			email: MOCK_USER.email,
			password: 'password123',
			// A new account starts on the device's timezone.
			timeZone: HOST_TIME_ZONE,
		})
		await expect(homePage.dashboardHome).toBeVisible()
		await expect(page).toHaveURL(new RegExp(`${DASHBOARD_PATH}?$`))
		expect(await readAccessToken(page)).toBe(MOCK_ACCESS_TOKEN)
		await page.reload()
		await expect(homePage.dashboardHome).toBeVisible()
		expect(await readAccessToken(page)).toBe(MOCK_ACCESS_TOKEN)
	})

	test('failed registration stores no token and can be retried', async ({
		page,
		registerPage,
		homePage,
	}) => {
		await mockRegisterResponse(page, 409, AUTH_ERRORS.EMAIL_TAKEN)
		await registerPage.fill(MOCK_USER.name, MOCK_USER.email, 'password123')
		await registerPage.submit()
		await expect(registerPage.registerEmailError).toHaveText(
			AUTH_ERRORS.EMAIL_TAKEN.message,
		)
		expect(await readAccessToken(page)).toBeNull()
		await expect(registerPage.registerSubmit).toBeEnabled()
		await mockRegisterResponse(page, 200, MOCK_LOGIN_SUCCESS)
		await registerPage.registerEmail.fill('new-user@example.com')
		await registerPage.submit()
		await expect(homePage.dashboardHome).toBeVisible()
	})
})
