import { TimeProgressChart } from '@/features/time-tracker'
import { WorkoutProgressChart } from '@/features/workout'
import { DASHBOARD_TEST_IDS } from '@/shared/ui/test-ids'
import { DashboardHomeLayout } from './dashboard-home-layout'
import { LiveClock } from './live-clock'

export function DashboardHomePage() {
	return (
		<DashboardHomeLayout testId={DASHBOARD_TEST_IDS.home}>
			<div className="mb-8">
				<LiveClock />
			</div>

			<div className="w-full flex flex-col gap-6">
				<TimeProgressChart />
				<WorkoutProgressChart />
			</div>
		</DashboardHomeLayout>
	)
}
