import { useNavigate } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { DesktopConnectionCard } from '@/features/desktop-connection'
import {
	DesktopStatusBadge,
	TIME_TRACKER_TEST_IDS,
	TimeTrackerWidget,
} from '@/features/time-tracker'
import { TimeTrackerLayout } from './time-tracker-layout'

export function TimeTrackerPage({
	desktopRequest,
}: {
	desktopRequest?: string
}) {
	const navigate = useNavigate()

	const [activeRequest, setActiveRequest] = useState(desktopRequest)

	const clearRequestUrl = () => {
		void navigate({ to: '/dashboard/time-tracker', search: {}, replace: true })
	}

	const dismissRequest = () => {
		setActiveRequest(undefined)
		clearRequestUrl()
	}

	useEffect(() => {
		if (desktopRequest) setActiveRequest(desktopRequest)
	}, [desktopRequest])

	return (
		<div className="space-y-6">
			{activeRequest && (
				<DesktopConnectionCard
					key={activeRequest}
					requestId={activeRequest}
					onApproved={clearRequestUrl}
					onDismiss={dismissRequest}
				/>
			)}
			<TimeTrackerLayout
				testId={TIME_TRACKER_TEST_IDS.page}
				badge={<DesktopStatusBadge />}
			>
				<TimeTrackerWidget />
			</TimeTrackerLayout>
		</div>
	)
}
