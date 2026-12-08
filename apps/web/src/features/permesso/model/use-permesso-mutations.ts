import type { PermessoStatusResponse } from '@my-time/contracts'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { permessoKeys } from '../api/keys'
import { permessoMutations } from '../api/mutations'
import { permessoQueries } from '../api/queries'

/** Most changes answer with the new status, so no refetch is needed. */
function useSetStatus() {
	const queryClient = useQueryClient()

	return (status: PermessoStatusResponse) => {
		queryClient.setQueryData(permessoQueries.status().queryKey, status)
	}
}

export function useSavePracticeNumber() {
	const setStatus = useSetStatus()

	return useMutation({
		...permessoMutations.savePracticeNumber,
		onSuccess: (status) => setStatus(status),
	})
}

export function useUpdateSchedule() {
	const setStatus = useSetStatus()

	return useMutation({
		...permessoMutations.updateSchedule,
		onSuccess: (status) => setStatus(status),
	})
}

export function useRunCheck() {
	const queryClient = useQueryClient()

	return useMutation({
		...permessoMutations.runCheck,
		// Stays pending until the new status and history are on screen.
		onSuccess: () =>
			Promise.all([
				queryClient.invalidateQueries({ queryKey: permessoKeys.status }),
				queryClient.invalidateQueries({ queryKey: permessoKeys.history }),
			]),
	})
}

export function useDisconnectTelegram() {
	const setStatus = useSetStatus()

	return useMutation({
		...permessoMutations.disconnectTelegram,
		onSuccess: (status) => setStatus(status),
	})
}

export function useResetPermesso() {
	const queryClient = useQueryClient()
	const setStatus = useSetStatus()

	return useMutation({
		...permessoMutations.reset,
		onSuccess: (status) => {
			setStatus(status)
			queryClient.setQueryData(permessoQueries.history().queryKey, [])
		},
	})
}
