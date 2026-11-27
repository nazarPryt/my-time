import { useEffect } from 'react'
import { startTimeTrackerSync } from './session-sync'
import { useTimeTrackerStore } from './store'
import { useWeeklyFollowsSummary } from './use-weekly-progress'

export function useTimeTrackerSync(): void {
	useEffect(() => startTimeTrackerSync(useTimeTrackerStore.getState()), [])
	useWeeklyFollowsSummary()
}
