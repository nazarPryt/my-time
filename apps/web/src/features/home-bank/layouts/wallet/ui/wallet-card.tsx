import type { ComponentProps, CSSProperties } from 'react'
import { cn } from '@/shared/lib/cn'

type Props = ComponentProps<'button'> & {
	selected: boolean
	background: string
}

/** A gradient card in the rail, chosen with a white ring; its children are the top line and the balance. */
export function WalletCard({
	selected,
	background,
	className,
	children,
	...props
}: Props) {
	const style: CSSProperties = { background }

	return (
		<button
			type="button"
			aria-pressed={selected}
			style={style}
			className={cn(
				'relative flex h-[92px] shrink-0 basis-[44%] snap-start flex-col justify-between overflow-hidden rounded-2xl px-3.5 py-3 text-left text-white shadow-[0_10px_30px_-12px_rgb(0_0_0/0.65)] transition-[translate,box-shadow] duration-200 outline-none hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-[6px] focus-visible:outline-ring md:h-[124px] md:basis-[220px] md:rounded-[18px] md:px-[18px] md:py-4',
				selected &&
					'ring-2 ring-white/85 ring-offset-2 ring-offset-background shadow-[0_16px_40px_-12px_rgb(0_0_0/0.8)]',
				className,
			)}
			{...props}
		>
			{/* A soft shine from the top right corner. */}
			<span
				aria-hidden
				className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_90%_at_100%_0%,rgb(255_255_255/0.18),transparent_50%)]"
			/>
			{children}
		</button>
	)
}
