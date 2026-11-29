import type { SessionResponse } from '@my-time/contracts'
import { Trash2 } from 'lucide-react'
import { Button } from '@/shared/ui/button'
import { ConfirmDialog } from '@/shared/ui/confirm-dialog'
import { TIME_TRACKER_TEST_IDS } from '../test-ids'

interface Props {
	activeSession: SessionResponse | null
	submitting: boolean
	onStart: () => void
	onStop: () => void
	onAbandon: (sessionId: string) => void
}

export function TimerControls({
	activeSession,
	submitting,
	onStart,
	onStop,
	onAbandon,
}: Props) {
	if (!activeSession) {
		return (
			<Button
				size="lg"
				onClick={onStart}
				isLoading={submitting}
				data-testid={TIME_TRACKER_TEST_IDS.startBtn}
				className="w-36"
			>
				Start Work
			</Button>
		)
	}

	return (
		<div className="flex items-center gap-2">
			<Button
				variant="outline"
				size="lg"
				onClick={onStop}
				isLoading={submitting}
				data-testid={TIME_TRACKER_TEST_IDS.stopBtn}
				className="w-36"
			>
				Stop Work
			</Button>
			<ConfirmDialog
				trigger={
					<Button
						variant="ghost"
						size="icon"
						className="text-muted-foreground hover:text-destructive"
						disabled={submitting}
						data-testid={TIME_TRACKER_TEST_IDS.deleteTrigger}
					>
						<Trash2 className="size-4" />
					</Button>
				}
				title="Delete session?"
				description="This session will be discarded and won't count toward your totals. Use this if you forgot to stop tracking."
				confirmLabel="Delete"
				variant="destructive"
				onConfirm={() => onAbandon(activeSession.id)}
			/>
		</div>
	)
}
