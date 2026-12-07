import { format, getDaysInMonth, subMonths } from 'date-fns'
import { WORKOUT_TEST_IDS } from '@/features/workout/test-ids'
import {
	API_WORKOUT_PROGRESS,
	mockWorkoutProgressByMonth,
	progressForMonth,
} from '../workout/workout.mocks'
import { expect, test } from './home.fixtures'

// The mocked account uses the browser's timezone, so the host's date is "today".
const now = new Date()
const THIS_MONTH = format(now, 'yyyy-MM')
const TODAY = format(now, 'yyyy-MM-dd')
const lastMonthDate = subMonths(now, 1)
const LAST_MONTH = format(lastMonthDate, 'yyyy-MM')
const PAST_MONTH_TOTALS: Record<number, number> = { 3: 120, 14: 25 }

test.describe('Push-ups calendar on dashboard home', () => {
	test('starts on the chart and switches to the calendar and back', async ({
		homePage,
	}) => {
		await homePage.goto()

		await expect(homePage.chartRadio).toBeChecked()
		await expect(homePage.calendar).not.toBeVisible()

		await homePage.calendarViewOption.click()

		await expect(homePage.calendarRadio).toBeChecked()
		await expect(homePage.calendar).toBeVisible()
		await expect(homePage.progressChart).toContainText('Goal: 100 reps')

		await homePage.chartViewOption.click()

		await expect(homePage.chartRadio).toBeChecked()
		await expect(homePage.calendar).not.toBeVisible()
	})

	test("hidden screen-reader text doesn't make the page itself scroll", async ({
		page,
		homePage,
	}) => {
		const pageOverflow = () =>
			page.evaluate(
				() =>
					document.documentElement.scrollHeight -
					document.documentElement.clientHeight,
			)
		await page.setViewportSize({ width: 1280, height: 600 })
		await homePage.goto()
		await expect(homePage.chartRadio).toBeChecked()

		expect(await pageOverflow()).toBe(0)

		await homePage.calendarViewOption.click()
		await expect(homePage.calendar).toBeVisible()

		expect(await pageOverflow()).toBe(0)
	})

	test('arrow keys switch between chart and calendar', async ({
		page,
		homePage,
	}) => {
		await homePage.goto()

		await homePage.chartRadio.focus()
		await page.keyboard.press('ArrowRight')

		await expect(homePage.calendarRadio).toBeChecked()
		await expect(homePage.calendar).toBeVisible()
	})

	test('shows each day of a past month with its push-ups and goal days', async ({
		page,
		homePage,
	}) => {
		await mockWorkoutProgressByMonth(page, (month) =>
			month === LAST_MONTH ? PAST_MONTH_TOTALS : {},
		)
		await homePage.goto()
		await homePage.calendarViewOption.click()
		await homePage.prevMonthBtn.click()

		await expect(homePage.chartMonthLabel).toHaveText(
			format(lastMonthDate, 'MMMM yyyy'),
		)
		await expect(homePage.calendarDays).toHaveCount(
			getDaysInMonth(lastMonthDate),
		)

		const goalDay = homePage.calendarDay(`${LAST_MONTH}-03`)
		await expect(
			goalDay.getByTestId(WORKOUT_TEST_IDS.calendarDayTotal),
		).toHaveText('120')
		await expect(goalDay).toHaveAttribute('data-goal-reached', 'true')
		await expect(goalDay).toContainText('120 push-ups, goal reached')

		const shortDay = homePage.calendarDay(`${LAST_MONTH}-14`)
		await expect(
			shortDay.getByTestId(WORKOUT_TEST_IDS.calendarDayTotal),
		).toHaveText('25')
		await expect(shortDay).toHaveAttribute('data-goal-reached', 'false')

		const restDay = homePage.calendarDay(`${LAST_MONTH}-05`)
		await expect(
			restDay.getByTestId(WORKOUT_TEST_IDS.calendarDayTotal),
		).toHaveCount(0)
		await expect(restDay).toContainText('no push-ups')
	})

	test("judges each month by that month's own goal", async ({
		page,
		homePage,
	}) => {
		// 80 push-ups on the 1st of both months: enough only for last month's goal.
		await mockWorkoutProgressByMonth(
			page,
			() => ({ 1: 80 }),
			(month) => (month === LAST_MONTH ? 70 : 100),
		)
		await homePage.goto()
		await homePage.calendarViewOption.click()

		await expect(homePage.progressChart).toContainText('Goal: 100 reps')
		await expect(homePage.calendarDay(`${THIS_MONTH}-01`)).toHaveAttribute(
			'data-goal-reached',
			'false',
		)

		await homePage.prevMonthBtn.click()

		await expect(homePage.progressChart).toContainText('Goal: 70 reps')
		await expect(homePage.calendarDay(`${LAST_MONTH}-01`)).toHaveAttribute(
			'data-goal-reached',
			'true',
		)
	})

	test('marks today and leaves the days after it empty', async ({
		page,
		homePage,
	}) => {
		const everyDay = Object.fromEntries(
			Array.from({ length: 31 }, (_, i) => [i + 1, 50]),
		)
		await mockWorkoutProgressByMonth(page, () => everyDay)
		await homePage.goto()
		await homePage.calendarViewOption.click()

		await expect(homePage.chartMonthLabel).toHaveText(format(now, 'MMMM yyyy'))
		await expect(homePage.calendarDay(TODAY)).toContainText(
			'today: 50 push-ups',
		)
		// Only today and the days before it can have push-ups.
		await expect(
			homePage.calendar.getByTestId(WORKOUT_TEST_IDS.calendarDayTotal),
		).toHaveCount(now.getDate())
	})

	test('shows the calendar loading while a month loads', async ({
		page,
		homePage,
	}) => {
		await homePage.goto()
		await homePage.calendarViewOption.click()
		await expect(homePage.calendar).toBeVisible()

		await page.unroute(API_WORKOUT_PROGRESS)
		let release!: () => void
		const held = new Promise<void>((resolve) => {
			release = resolve
		})
		await page.route(API_WORKOUT_PROGRESS, async (route) => {
			await held
			await route.fulfill({
				status: 200,
				contentType: 'application/json',
				body: JSON.stringify(progressForMonth(LAST_MONTH, { 2: 110 })),
			})
		})

		await homePage.prevMonthBtn.click()

		await expect(homePage.chartLoading).toBeVisible()
		await expect(homePage.calendar).not.toBeVisible()
		release()
		await expect(homePage.chartLoading).not.toBeVisible()
		await expect(
			homePage
				.calendarDay(`${LAST_MONTH}-02`)
				.getByTestId(WORKOUT_TEST_IDS.calendarDayTotal),
		).toHaveText('110')
	})

	test('this month is shown first', async ({ page, homePage }) => {
		await mockWorkoutProgressByMonth(page, () => ({}))
		await homePage.goto()
		await homePage.calendarViewOption.click()

		await expect(homePage.calendarDay(`${THIS_MONTH}-01`)).toBeVisible()
	})
})
