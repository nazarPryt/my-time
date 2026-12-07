import { zodResolver } from '@hookform/resolvers/zod'
import {
	BANK_SUBSCRIPTION_EVERY_MAX,
	type BankAccount,
	type BankSubscription,
	BankSubscriptionNameSchema,
	BankSubscriptionUnitSchema,
	type CreateBankSubscriptionRequest,
	formatMinorAsAmount,
	isValidSubscriptionInterval,
	parseAmountToMinor,
	type UpdateBankSubscriptionRequest,
} from '@my-time/contracts'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { useAccountTimeZone } from '@/shared/lib/account'
import { todayIso } from '../lib/month'
import { ERRORS } from './error-messages'
import { useSaveSubscription } from './use-home-bank-subscriptions'

/** The empty value of the category select: no category. */
export const NO_CATEGORY = 'none'

const SubscriptionFormSchema = z
	.object({
		name: BankSubscriptionNameSchema,
		amount: z
			.string()
			.refine(
				(value) => (parseAmountToMinor(value) ?? 0) > 0,
				'Enter an amount above 0, like 12.50',
			),
		accountId: z.string().min(1, 'Choose an account'),
		categoryId: z.string(),
		unit: BankSubscriptionUnitSchema,
		every: z.string(),
		nextDueOn: z.iso.date('Choose a date'),
	})
	.superRefine((values, ctx) => {
		if (!isValidSubscriptionInterval(values.unit, Number(values.every)))
			ctx.addIssue({
				code: 'custom',
				path: ['every'],
				message: `Enter a whole number from 1 to ${BANK_SUBSCRIPTION_EVERY_MAX[values.unit]}`,
			})
	})
type SubscriptionFormValues = z.infer<typeof SubscriptionFormSchema>

/** What the form does: add one, edit one, or restart a cancelled one with a new date. */
export type SubscriptionFormTarget =
	| { mode: 'add' }
	| { mode: 'edit'; subscription: BankSubscription }
	| { mode: 'restart'; subscription: BankSubscription }

type Options = {
	target: SubscriptionFormTarget
	accounts: BankAccount[]
	onSaved: () => void
}

function laterDay(a: string, b: string): string {
	return a > b ? a : b
}

function initialValues(
	target: SubscriptionFormTarget,
	accounts: BankAccount[],
	today: string,
): SubscriptionFormValues {
	if (target.mode === 'add') {
		const defaultAccount = accounts.find((a) => a.isDefault) ?? accounts[0]
		return {
			name: '',
			amount: '',
			accountId: defaultAccount?.id ?? '',
			categoryId: NO_CATEGORY,
			unit: 'month',
			every: '1',
			nextDueOn: today,
		}
	}
	const { subscription } = target
	return {
		name: subscription.name,
		amount: formatMinorAsAmount(subscription.amountMinor),
		accountId: subscription.accountId,
		categoryId: subscription.categoryId ?? NO_CATEGORY,
		unit: subscription.unit,
		every: String(subscription.every),
		// A cancelled one may point at a date that has passed; restarting needs today or later.
		nextDueOn:
			target.mode === 'restart'
				? laterDay(subscription.nextDueOn, today)
				: subscription.nextDueOn,
	}
}

function toCreateBody(
	values: SubscriptionFormValues,
): CreateBankSubscriptionRequest {
	return {
		name: values.name,
		amountMinor: parseAmountToMinor(values.amount) ?? 0,
		accountId: values.accountId,
		categoryId: values.categoryId === NO_CATEGORY ? null : values.categoryId,
		unit: values.unit,
		every: Number(values.every),
		nextDueOn: values.nextDueOn,
	}
}

/**
 * Only what changed: a new schedule or next charge date re-anchors the
 * subscription on the server, so unchanged ones are left out. Restarting
 * always sends the date.
 */
function toUpdateBody(
	values: SubscriptionFormValues,
	subscription: BankSubscription,
	restart: boolean,
): UpdateBankSubscriptionRequest {
	const next = toCreateBody(values)
	const body: UpdateBankSubscriptionRequest = {
		name: next.name,
		amountMinor: next.amountMinor,
		accountId: next.accountId,
		categoryId: next.categoryId,
	}
	if (next.unit !== subscription.unit || next.every !== subscription.every) {
		body.unit = next.unit
		body.every = next.every
	}
	if (restart || next.nextDueOn !== subscription.nextDueOn)
		body.nextDueOn = next.nextDueOn
	return body
}

export function useSubscriptionForm({ target, accounts, onSaved }: Options) {
	const saveSubscription = useSaveSubscription()
	const timeZone = useAccountTimeZone()
	const form = useForm<SubscriptionFormValues>({
		resolver: zodResolver(SubscriptionFormSchema),
		defaultValues: initialValues(target, accounts, todayIso(timeZone)),
	})

	const accountId = form.watch('accountId')

	const currency = accounts.find((a) => a.id === accountId)?.currency

	/** The amount is in the account's currency: another currency asks for it again. */
	function changeAccount(nextId: string) {
		const before = accounts.find((a) => a.id === form.getValues('accountId'))
		const after = accounts.find((a) => a.id === nextId)
		form.setValue('accountId', nextId, { shouldValidate: true })
		if (before && after && before.currency !== after.currency)
			form.setValue('amount', '')
	}

	const onSubmit = form.handleSubmit((values) => {
		if (target.mode === 'add') {
			saveSubscription.mutate(
				{ id: null, body: toCreateBody(values) },
				{ onSuccess: onSaved },
			)
			return
		}
		saveSubscription.mutate(
			{
				id: target.subscription.id,
				body: toUpdateBody(
					values,
					target.subscription,
					target.mode === 'restart',
				),
			},
			{ onSuccess: onSaved },
		)
	})

	const { error } = saveSubscription

	return {
		form,
		currency,
		changeAccount,
		onSubmit,
		error:
			error &&
			(error.status === 400 || error.status === 404
				? error.value.message
				: ERRORS.saveSubscription),
		submitting: saveSubscription.isPending,
	}
}
