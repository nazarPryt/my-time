import type { ReactNode } from 'react'

/** A labelled group of chips in the composer. */
export function ComposerField({
	label,
	children,
}: {
	label: string
	children: ReactNode
}) {
	return (
		<fieldset className="mt-3.5 min-w-0">
			<legend className="mb-1.5 text-xs font-medium text-muted-foreground">
				{label}
			</legend>
			{children}
		</fieldset>
	)
}
