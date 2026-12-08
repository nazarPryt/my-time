import type { ReactNode } from 'react'

interface Props {
	title: string
	/** What sits on the right: a hint or a legend. */
	children?: ReactNode
}

/** The title row of a panel below the hero. */
export function PanelHeader({ title, children }: Props) {
	return (
		<div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 pt-4 pb-1.5 sm:px-4.5">
			<h2 className="text-sm font-semibold text-foreground">{title}</h2>
			{children}
		</div>
	)
}
