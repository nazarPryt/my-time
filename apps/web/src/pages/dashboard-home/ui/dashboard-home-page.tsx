import { TimeProgressChart } from '@/features/time-tracker'
import { WorkoutProgressChart } from '@/features/workout'
import { DASHBOARD_TEST_IDS } from '@/shared/ui/test-ids'
import { DashboardHomeLayout } from './dashboard-home-layout'
import { LiveClock } from './live-clock'
import { StatCard } from './stat-card'

export function DashboardHomePage() {
	return (
		<DashboardHomeLayout testId={DASHBOARD_TEST_IDS.home}>
			<div className="mb-10">
				<LiveClock />
				<p className="mt-2 text-sm text-muted-foreground">
					Start tracking to see where your time goes.
				</p>
			</div>

			<div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-xl mb-8">
				<StatCard label="Today" value="0h 00m" sub="No entries yet" />
				<StatCard label="This week" value="0h 00m" sub="Goal: 40h" />
				<StatCard label="Projects" value="0" sub="None active" />
			</div>

			<div className="w-full flex flex-col gap-6">
				<TimeProgressChart />
				<WorkoutProgressChart />
			</div>
		</DashboardHomeLayout>
	)
}
