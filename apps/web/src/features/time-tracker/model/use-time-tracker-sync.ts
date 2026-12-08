import { useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import { startTimeTrackerSync } from './session-sync'
import { useTimeTrackerStore } from './store'

export function useTimeTrackerSync(): void {
	const queryClient = useQueryClient()

	useEffect(
		() => startTimeTrackerSync(useTimeTrackerStore.getState(), queryClient),
		[queryClient],
	)
}
