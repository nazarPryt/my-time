import { Link } from '@tanstack/react-router'
import { ArrowLeft } from 'lucide-react'
import type { PageLayoutProps } from '@/shared/types'
import { Button } from '@/shared/ui'
import { DESKTOP_SETUP_TEST_IDS as DS } from '../test-ids'

export function DesktopLayout({ children }: PageLayoutProps) {
	return (
		<div className="mx-auto w-full max-w-3xl space-y-6">
			<Button asChild variant="ghost" size="sm">
				<Link to="/dashboard/time-tracker" data-testid={DS.back}>
					<ArrowLeft aria-hidden="true" /> Back to time tracker
				</Link>
			</Button>
			{children}
		</div>
	)
}
