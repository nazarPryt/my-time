import { z } from 'zod'
import { AmountMinorSchema, CurrencySchema } from './money'
import { BANK_TRANSACTION_NOTE_MAX } from './transactions'

// Repeating bills. Only the API calculates due dates; the web shows what it returns.

export const BANK_SUBSCRIPTION_UNITS = ['day', 'week', 'month', 'year'] as const
export const BankSubscriptionUnitSchema = z.enum(BANK_SUBSCRIPTION_UNITS)
export type BankSubscriptionUnit = z.infer<typeof BankSubscriptionUnitSchema>

/** The largest N in "every N units", about ten years in each unit. */
export const BANK_SUBSCRIPTION_EVERY_MAX: Record<BankSubscriptionUnit, number> =
	{ day: 3650, week: 520, month: 120, year: 10 }

/** How many upcoming charges a subscription lists. */
export const BANK_SUBSCRIPTION_UPCOMING_MAX = 60

/** Same limit as a transaction note: the name becomes the note of each charge. */
export const BANK_SUBSCRIPTION_NAME_MAX = BANK_TRANSACTION_NOTE_MAX

export const BankSubscriptionNameSchema = z
	.string()
	.trim()
	.min(1, 'Enter a name')
	.max(
		BANK_SUBSCRIPTION_NAME_MAX,
		`Use at most ${BANK_SUBSCRIPTION_NAME_MAX} characters`,
	)

const EverySchema = z.number().int().min(1, 'At least 1')

export const BankSubscriptionSchema = z.object({
	id: z.uuid(),
	name: z.string(),
	accountId: z.uuid(),
	/** The account's currency; the amount is in it. */
	currency: CurrencySchema,
	categoryId: z.uuid().nullable(),
	amountMinor: z.number().int(),
	unit: BankSubscriptionUnitSchema,
	/** N in "every N units". */
	every: z.number().int(),
	/** The next charge; for a cancelled subscription, the one it would have been. */
	nextDueOn: z.iso.date(),
	/** False once cancelled: no more charges, not counted in the monthly cost. */
	active: z.boolean(),
	/** Active and charged within the next 7 days (the account's timezone). */
	dueSoon: z.boolean(),
	/** Days from today to the next charge (0 = today); null when cancelled. */
	daysUntilDue: z.number().int().nullable(),
	/**
	 * The next charges, `nextDueOn` first, up to a year ahead (at most
	 * BANK_SUBSCRIPTION_UPCOMING_MAX); empty when cancelled.
	 */
	upcomingDueOn: z.array(z.iso.date()),
	/** What it costs per month on average, rounded for display; the totals round once. */
	monthlyCostMinor: z.number().int(),
	cancelledAt: z.string().nullable(),
	createdAt: z.string(),
})
export type BankSubscription = z.infer<typeof BankSubscriptionSchema>

export const BankSubscriptionMonthlyCostSchema = z.object({
	currency: CurrencySchema,
	/** Active subscriptions only, rounded once to cents. Shown, never stored. */
	amountMinor: z.number().int(),
})
export type BankSubscriptionMonthlyCost = z.infer<
	typeof BankSubscriptionMonthlyCostSchema
>

export const BankSubscriptionOverviewSchema = z.object({
	/** Sorted by next charge date, then name. */
	subscriptions: z.array(BankSubscriptionSchema),
	/** One entry per currency that has an active subscription, alphabetically. */
	monthlyCost: z.array(BankSubscriptionMonthlyCostSchema),
})
export type BankSubscriptionOverview = z.infer<
	typeof BankSubscriptionOverviewSchema
>

/** True when N fits the unit (1 up to BANK_SUBSCRIPTION_EVERY_MAX). */
export function isValidSubscriptionInterval(
	unit: BankSubscriptionUnit,
	every: number,
): boolean {
	return (
		Number.isInteger(every) &&
		every >= 1 &&
		every <= BANK_SUBSCRIPTION_EVERY_MAX[unit]
	)
}

const intervalIssue = (unit: BankSubscriptionUnit) =>
	`Use at most ${BANK_SUBSCRIPTION_EVERY_MAX[unit]} for ${unit}s`

const SubscriptionFieldsSchema = z.object({
	name: BankSubscriptionNameSchema,
	accountId: z.uuid(),
	/** Must be an expense category; optional. */
	categoryId: z.uuid().nullable(),
	amountMinor: AmountMinorSchema,
	unit: BankSubscriptionUnitSchema,
	every: EverySchema,
	/** The first charge (today or later); it also fixes the day of the month or year. */
	nextDueOn: z.iso.date(),
})

export const CreateBankSubscriptionRequestSchema =
	SubscriptionFieldsSchema.superRefine((value, ctx) => {
		if (!isValidSubscriptionInterval(value.unit, value.every))
			ctx.addIssue({
				code: 'custom',
				path: ['every'],
				message: intervalIssue(value.unit),
			})
	})
export type CreateBankSubscriptionRequest = z.infer<
	typeof CreateBankSubscriptionRequestSchema
>

/**
 * Only the fields sent change. `unit` and `every` go together. A new
 * `nextDueOn` (today or later) becomes the new anchor and restarts a
 * cancelled subscription.
 */
export const UpdateBankSubscriptionRequestSchema =
	SubscriptionFieldsSchema.partial().superRefine((value, ctx) => {
		if ((value.unit === undefined) !== (value.every === undefined)) {
			ctx.addIssue({
				code: 'custom',
				path: ['every'],
				message: 'Send unit and every together',
			})
			return
		}
		if (
			value.unit !== undefined &&
			value.every !== undefined &&
			!isValidSubscriptionInterval(value.unit, value.every)
		)
			ctx.addIssue({
				code: 'custom',
				path: ['every'],
				message: intervalIssue(value.unit),
			})
	})
export type UpdateBankSubscriptionRequest = z.infer<
	typeof UpdateBankSubscriptionRequestSchema
>
