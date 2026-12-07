import type { Locator, Page } from '@playwright/test'
import { WORKOUT_TEST_IDS } from '@/features/workout/test-ids'
import { BaseLocators } from '../base-locators'

export class WorkoutLocators extends BaseLocators {
	// Page container
	readonly workoutPage: Locator
	readonly workoutLoading: Locator
	/** The skeleton the dashboard shows before the page itself mounts. */
	readonly pendingSkeleton: Locator

	// Header
	readonly header: Locator
	readonly dateLabel: Locator

	// Hero counter
	readonly heroCounter: Locator
	readonly totalReps: Locator
	readonly progressBarFill: Locator
	readonly repsLeft: Locator
	readonly goalReached: Locator
	readonly goalDisplayBtn: Locator
	// The goal editor opens in a popover outside the hero card.
	readonly goalForm: Locator
	/** The editor on a narrow screen, sliding up from the bottom. */
	readonly goalSheet: Locator
	readonly goalInput: Locator
	readonly goalSetBtn: Locator
	readonly goalStepDown: Locator
	readonly goalStepUp: Locator
	readonly goalError: Locator

	// Quick add buttons
	readonly quickAddButtons: Locator

	// Any number of reps
	readonly customRepsForm: Locator
	readonly customRepsInput: Locator
	readonly customRepsSubmit: Locator
	readonly customRepsStepDown: Locator
	readonly customRepsStepUp: Locator
	readonly customRepsError: Locator

	readonly restTimerDial: Locator
	readonly restTimerElapsed: Locator

	// Sets log
	readonly setsLogEmpty: Locator
	readonly setsLog: Locator
	readonly setsCount: Locator
	readonly resetDayTrigger: Locator
	readonly setRows: Locator

	constructor(page: Page) {
		super(page)

		this.workoutPage = page.getByTestId(WORKOUT_TEST_IDS.page)
		this.workoutLoading = this.workoutPage.getByTestId(WORKOUT_TEST_IDS.loading)
		this.pendingSkeleton = page.getByTestId(WORKOUT_TEST_IDS.loading)

		this.header = this.workoutPage.getByTestId(WORKOUT_TEST_IDS.header)
		this.dateLabel = this.header.getByTestId(WORKOUT_TEST_IDS.date)

		this.heroCounter = this.workoutPage.getByTestId(
			WORKOUT_TEST_IDS.heroCounter,
		)
		this.totalReps = this.heroCounter.getByTestId(WORKOUT_TEST_IDS.totalReps)
		this.progressBarFill = this.heroCounter.getByTestId(
			WORKOUT_TEST_IDS.progressBarFill,
		)
		this.repsLeft = this.heroCounter.getByTestId(WORKOUT_TEST_IDS.repsLeft)
		this.goalReached = this.heroCounter.getByTestId(
			WORKOUT_TEST_IDS.goalReached,
		)
		this.goalDisplayBtn = this.heroCounter.getByTestId(
			WORKOUT_TEST_IDS.goalDisplayBtn,
		)
		this.goalForm = page.getByTestId(WORKOUT_TEST_IDS.goalForm)
		this.goalSheet = page.getByTestId(WORKOUT_TEST_IDS.goalSheet)
		this.goalInput = this.goalForm.getByTestId(WORKOUT_TEST_IDS.goalInput)
		this.goalSetBtn = this.goalForm.getByTestId(WORKOUT_TEST_IDS.goalSetBtn)
		this.goalStepDown = this.goalForm.getByTestId(WORKOUT_TEST_IDS.goalStepDown)
		this.goalStepUp = this.goalForm.getByTestId(WORKOUT_TEST_IDS.goalStepUp)
		this.goalError = this.goalForm.getByTestId(WORKOUT_TEST_IDS.goalError)

		this.quickAddButtons = this.workoutPage.getByTestId(
			WORKOUT_TEST_IDS.quickAddButtons,
		)

		this.customRepsForm = this.workoutPage.getByTestId(
			WORKOUT_TEST_IDS.customRepsForm,
		)
		this.customRepsInput = this.customRepsForm.getByTestId(
			WORKOUT_TEST_IDS.customRepsInput,
		)
		this.customRepsSubmit = this.customRepsForm.getByTestId(
			WORKOUT_TEST_IDS.customRepsSubmit,
		)
		this.customRepsStepDown = this.customRepsForm.getByTestId(
			WORKOUT_TEST_IDS.customRepsStepDown,
		)
		this.customRepsStepUp = this.customRepsForm.getByTestId(
			WORKOUT_TEST_IDS.customRepsStepUp,
		)
		this.customRepsError = this.workoutPage.getByTestId(
			WORKOUT_TEST_IDS.customRepsError,
		)

		this.restTimerDial = this.workoutPage
			.getByTestId(WORKOUT_TEST_IDS.restTimer)
			.getByTestId(WORKOUT_TEST_IDS.restTimerDial)
		this.restTimerElapsed = this.restTimerDial.getByTestId(
			WORKOUT_TEST_IDS.restTimerElapsed,
		)

		this.setsLogEmpty = this.workoutPage.getByTestId(
			WORKOUT_TEST_IDS.setsLogEmpty,
		)
		this.setsLog = this.workoutPage.getByTestId(WORKOUT_TEST_IDS.setsLog)
		this.setsCount = this.setsLog.getByTestId(WORKOUT_TEST_IDS.setsCount)
		this.resetDayTrigger = this.setsLog.getByTestId(
			WORKOUT_TEST_IDS.resetDayTrigger,
		)
		this.setRows = this.setsLog.getByTestId(WORKOUT_TEST_IDS.setRow)
	}

	deleteSetTrigger(index: number) {
		return this.setRows
			.nth(index)
			.getByTestId(WORKOUT_TEST_IDS.deleteSetTrigger)
	}

	quickAddBtn(reps: number) {
		return this.quickAddButtons.getByTestId(WORKOUT_TEST_IDS.quickAddBtn(reps))
	}

	goalPreset(reps: number) {
		return this.goalForm.getByTestId(WORKOUT_TEST_IDS.goalPreset(reps))
	}
}
