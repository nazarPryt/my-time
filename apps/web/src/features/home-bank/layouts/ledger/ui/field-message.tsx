import type { ReactNode } from 'react'

/** A field's error, or nothing. */
export function FieldMessage({
	children,
	testId,
}: {
	children: ReactNode
	testId: string
}) {
	if (!children) return null
	return (
		<p data-testid={testId} className="mt-1 text-xs text-destructive">
			{children}
		</p>
	)
}
