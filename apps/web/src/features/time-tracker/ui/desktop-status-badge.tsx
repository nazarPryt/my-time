import { Link } from '@tanstack/react-router'
import type { VariantProps } from 'class-variance-authority'
import { Monitor } from 'lucide-react'
import { Badge, type badgeVariants } from '@/shared/ui/badge'
import type { DesktopStatus } from '../model/types'
import { useDesktopStatus } from '../model/use-desktop-status'
import { TIME_TRACKER_TEST_IDS as TT } from '../test-ids'

const VARIANTS = {
	checking: 'outline',
	connected: 'success',
	disconnected: 'outline',
	unknown: 'warning',
} as const satisfies Record<
	DesktopStatus,
	VariantProps<typeof badgeVariants>['variant']
>

export function DesktopStatusBadge() {
	const status = useDesktopStatus()

	const labels = {
		checking: 'Checking desktop…',
		connected: 'Desktop connected · Synced',
		disconnected: 'Desktop not connected',
		unknown: 'Desktop status unavailable',
	} as const
	const connected = status === 'connected'
	const content = (
		<>
			<Monitor aria-hidden="true" />
			{labels[status]}
		</>
	)

	return (
		<Badge
			asChild={!connected}
			variant={VARIANTS[status]}
			className={`h-6 gap-1.5 px-2.5${connected ? '' : ' hover:bg-muted'}`}
			data-testid={TT.desktopStatusBadge}
			title={
				status === 'connected'
					? 'A GNOME desktop is connected to your account and receiving live session updates.'
					: undefined
			}
		>
			{connected ? (
				content
			) : (
				<Link
					to="/dashboard/time-tracker/desktop"
					aria-label={`${labels[status]}. Open desktop setup.`}
				>
					{content}
				</Link>
			)}
		</Badge>
	)
}
