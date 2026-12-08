import { useQuery } from '@tanstack/react-query'
import { permessoQueries } from '../api/queries'
import { ERRORS } from './error-messages'
import {
	useResetPermesso,
	useRunCheck,
	useSavePracticeNumber,
	useUpdateSchedule,
} from './use-permesso-mutations'

/** Status, history and the page's changes; one line shows why the latest change failed. */
export function usePermesso() {
	const status = useQuery(permessoQueries.status())
	const history = useQuery(permessoQueries.history())
	const save = useSavePracticeNumber()
	const schedule = useUpdateSchedule()
	const check = useRunCheck()
	const reset = useResetPermesso()

	// Only failed ones: resetting a pending mutation would hide its spinner.
	function clearErrors() {
		for (const mutation of [save, schedule, check, reset])
			if (mutation.isError) mutation.reset()
	}

	function error(): string | null {
		if (status.isLoadingError || history.isLoadingError) return ERRORS.load
		if (save.isError) return ERRORS.save
		if (schedule.isError) return ERRORS.schedule
		if (check.error)
			return check.error.status === 409
				? check.error.value.message
				: ERRORS.check
		if (reset.isError) return ERRORS.reset
		return null
	}

	return {
		/** Undefined while loading or after a failed load. */
		status: status.data,
		loading: status.isPending,
		history: history.data ?? [],
		historyLoading: history.isPending,
		error: error(),
		submitting: save.isPending,
		savePracticeNumber: (practiceNumber: string) => {
			clearErrors()
			save.mutate(practiceNumber)
		},
		updatingSchedule: schedule.isPending,
		pendingCheckHour: schedule.isPending ? schedule.variables.hour : null,
		updateCheckHours: (checkHours: number[], hour: number) => {
			// Other hours stay clickable, and a second change would build on the old hours.
			if (schedule.isPending) return
			clearErrors()
			schedule.mutate({ checkHours, hour })
		},
		checking: check.isPending,
		check: () => {
			clearErrors()
			check.mutate()
		},
		resettingAll: reset.isPending,
		resetAll: () => {
			clearErrors()
			reset.mutate()
		},
	}
}
