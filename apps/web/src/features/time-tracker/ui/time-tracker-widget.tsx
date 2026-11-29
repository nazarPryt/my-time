import { cn } from '@/shared/lib/cn'
import { Badge } from '@/shared/ui/badge'
import { useTimeTrackerStore } from '../model/store'
import { useLiveSession } from '../model/use-live-data'
import { useTimeTrackerSync } from '../model/use-time-tracker-sync'
import { TIME_TRACKER_TEST_IDS } from '../test-ids'
import { SessionList } from './session-list'
import { TimeTrackerSkeleton } from './time-tracker-skeleton'
import { TimerControls } from './timer-controls'
import { TimerRing } from './timer-ring'
import { TodayStats } from './today-stats'

export function TimeTrackerWidget() {
	const { activeSession, loading } = useLiveSession()
	const submitting = useTimeTrackerStore((s) => s.submitting)
	const elapsed = useTimeTrackerStore((s) => s.elapsed)
	const error = useTimeTrackerStore((s) => s.error)
	const startWork = useTimeTrackerStore((s) => s.startWork)
	const stopWork = useTimeTrackerStore((s) => s.stopWork)
	const abandonSession = useTimeTrackerStore((s) => s.abandonSession)

	useTimeTrackerSync()

	const errorLine = error && (
		<p
			role="alert"
			data-testid={TIME_TRACKER_TEST_IDS.error}
			className="text-sm text-destructive"
		>
			{error}
		</p>
	)

	if (loading) {
		return (
			<>
				{errorLine}
				<TimeTrackerSkeleton />
			</>
		)
	}

	return (
		<>
			{errorLine}
			<div className="rounded-xl border border-border bg-card p-4 sm:p-8 flex flex-col items-center gap-6">
				<Badge
					variant={activeSession ? 'default' : 'outline'}
					data-testid={TIME_TRACKER_TEST_IDS.statusBadge}
					className={cn(
						'text-xs font-medium',
						!activeSession && 'text-muted-foreground',
					)}
				>
					{activeSession ? 'Working' : 'Ready'}
				</Badge>
				<TimerRing working={Boolean(activeSession)} elapsed={elapsed} />
				<TimerControls
					activeSession={activeSession}
					submitting={submitting}
					onStart={startWork}
					onStop={stopWork}
					onAbandon={abandonSession}
				/>
			</div>
			<TodayStats />
			<SessionList />
		</>
	)
}
