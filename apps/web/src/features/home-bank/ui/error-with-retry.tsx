import type { ReactNode } from 'react'
import { Button } from '@/shared/ui/button'

type Props = {
	/** The message. */
	children: ReactNode
	testId: string
	retryTestId: string
	retrying?: boolean
	onRetry: () => void
}

export function ErrorWithRetry({
	children,
	testId,
	retryTestId,
	retrying = false,
	onRetry,
}: Props) {
	return (
		<div className="flex flex-col items-start gap-3">
			<p data-testid={testId} role="alert" className="text-sm text-destructive">
				{children}
			</p>
			<Button
				size="sm"
				variant="outline"
				data-testid={retryTestId}
				isLoading={retrying}
				onClick={onRetry}
			>
				Try again
			</Button>
		</div>
	)
}
