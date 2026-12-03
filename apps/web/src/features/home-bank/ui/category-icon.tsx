import type { BankCategory } from '@my-time/contracts'
import { cn } from '@/shared/lib/cn'
import { categoryStyle } from '../lib/category-style'

interface Props {
	category: Pick<BankCategory, 'name' | 'kind'> | null | undefined
	/** Width and height in px. */
	size?: number
	round?: boolean
	className?: string
}

/** The category's icon on a tint of its colour; the same in every layout. */
export function CategoryIcon({
	category,
	size = 32,
	round = false,
	className,
}: Props) {
	const { icon: Icon, color } = categoryStyle(category)

	return (
		<span
			aria-hidden
			className={cn(
				'inline-grid shrink-0 place-items-center',
				round ? 'rounded-full' : 'rounded-[10px]',
				className,
			)}
			style={{
				width: size,
				height: size,
				color,
				background: `color-mix(in oklch, ${color} 16%, transparent)`,
			}}
		>
			<Icon size={Math.round(size * 0.5)} />
		</span>
	)
}
