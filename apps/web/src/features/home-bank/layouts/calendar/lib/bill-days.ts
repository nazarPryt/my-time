import type { BankSubscription } from '@my-time/contracts'

/**
 * The days bills fall on, from the API's upcoming charges (the web never
 * works out due dates itself): day → the subscriptions charged that day.
 */
export function billsByDay(
	active: readonly BankSubscription[],
): ReadonlyMap<string, BankSubscription[]> {
	const days = new Map<string, BankSubscription[]>()
	for (const subscription of active)
		for (const day of subscription.upcomingDueOn)
			days.set(day, [...(days.get(day) ?? []), subscription])
	return days
}
