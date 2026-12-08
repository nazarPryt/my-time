import { cn } from '@/shared/lib/cn'
import { formatElapsed } from '../lib/format-elapsed'
import { TIME_TRACKER_TEST_IDS } from '../test-ids'

const RADIUS = 80
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

interface Props {
	working: boolean
	elapsed: number
}

export function TimerRing({ working, elapsed }: Props) {
	const progress = working ? (elapsed % 60) / 60 : 0
	const strokeOffset = CIRCUMFERENCE * (1 - progress)

	return (
		<div className="relative">
			<svg
				width="200"
				height="200"
				className="-rotate-90"
				aria-label="Work timer"
				role="img"
			>
				<title>Work timer</title>
				<circle
					cx="100"
					cy="100"
					r={RADIUS}
					fill="none"
					stroke="currentColor"
					strokeWidth="6"
					className="text-border"
				/>
				<circle
					cx="100"
					cy="100"
					r={RADIUS}
					fill="none"
					stroke="currentColor"
					strokeWidth="6"
					strokeLinecap="round"
					strokeDasharray={CIRCUMFERENCE}
					strokeDashoffset={strokeOffset}
					className={cn(
						'transition-[stroke-dashoffset] duration-1000 ease-linear',
						working ? 'text-primary' : 'text-muted-foreground/25',
					)}
				/>
			</svg>
			<div className="absolute inset-0 flex flex-col items-center justify-center gap-0.5">
				<span
					className="text-3xl font-mono font-semibold tracking-tight text-foreground tabular-nums"
					data-testid={TIME_TRACKER_TEST_IDS.timer}
				>
					{formatElapsed(elapsed)}
				</span>
				{working && (
					<span className="text-[11px] text-muted-foreground">elapsed</span>
				)}
			</div>
		</div>
	)
}
