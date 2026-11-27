import { api } from '@/shared/lib/api'
import { apiMutationOptions } from '@/shared/lib/query'

/** `hour` is the one turned on or off, for its spinner; only `checkHours` is sent. */
type ScheduleChange = { checkHours: number[]; hour: number }

export const permessoMutations = {
	savePracticeNumber: apiMutationOptions((practiceNumber: string) =>
		api.permesso.put({ practiceNumber }),
	),
	updateSchedule: apiMutationOptions(({ checkHours }: ScheduleChange) =>
		api.permesso.schedule.put({
			checkHours,
			timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
		}),
	),
	runCheck: apiMutationOptions(() => api.permesso.check.post()),
	createTelegramLink: apiMutationOptions(() =>
		api.permesso.telegram.link.post(),
	),
	disconnectTelegram: apiMutationOptions(() =>
		api.permesso.telegram.disconnect.post(),
	),
	reset: apiMutationOptions(() => api.permesso.reset.post()),
}
