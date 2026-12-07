import type { ComponentProps } from 'react'
import {
	DialogContent,
	DialogDescription,
	DialogTitle,
} from '@/shared/ui/dialog'
import { WORKOUT_TEST_IDS } from '../test-ids'

interface GoalSheetProps
	extends Omit<ComponentProps<typeof DialogContent>, 'title'> {
	/** "Daily goal for December", for screen readers; the form shows its own. */
	title: string
}

/** On a narrow screen the goal editor slides up from the bottom. */
export function GoalSheet({ title, children, ...props }: GoalSheetProps) {
	return (
		<DialogContent
			data-testid={WORKOUT_TEST_IDS.goalSheet}
			className="top-auto bottom-0 left-0 block max-h-[92dvh] w-full max-w-none translate-x-0 translate-y-0 gap-0 overflow-y-auto rounded-t-2xl rounded-b-none bg-card px-4 pt-2 pb-[max(1rem,env(safe-area-inset-bottom))] duration-200 data-[state=closed]:animate-out data-[state=closed]:slide-out-to-bottom data-[state=open]:animate-in data-[state=open]:slide-in-from-bottom [&>[data-slot=dialog-close]]:hidden"
			{...props}
		>
			<DialogTitle className="sr-only">{title}</DialogTitle>
			<DialogDescription className="sr-only">
				The number of push-ups to do each day this month.
			</DialogDescription>
			<div
				aria-hidden
				className="mx-auto mb-3 h-1 w-10 rounded-full bg-input"
			/>
			{children}
		</DialogContent>
	)
}
