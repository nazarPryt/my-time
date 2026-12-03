import type { BankCategory } from '@my-time/contracts'
import { cn } from '@/shared/lib/cn'
import { CategoryIcon } from '../../../ui/category-icon'
import { COMMAND_TEST_IDS as T } from '../test-ids'
import { Kbd } from './kbd'

export const SUGGESTIONS_ID = 'home-bank-command-suggestions'

export function suggestionId(category: BankCategory): string {
	return `${SUGGESTIONS_ID}-${category.id}`
}

interface Props {
	suggestions: BankCategory[]
	active: number
	onPick: (index: number) => void
}

/** The categories for the word being typed; Tab, Enter or a click picks one. */
export function SuggestionList({ suggestions, active, onPick }: Props) {
	if (suggestions.length === 0) return null

	return (
		<div className="absolute inset-x-3 bottom-full z-10 mb-1.5 rounded-xl border border-border bg-popover p-1.5 text-popover-foreground shadow-2xl md:inset-x-auto md:bottom-auto md:left-11 md:top-[66px] md:mb-0 md:w-85">
			<div className="flex justify-between px-2 pt-1 pb-1.5 text-[11px] text-muted-foreground">
				<span>Category</span>
				<span className="inline-flex items-center gap-1">
					<Kbd className="h-4">Tab</Kbd> to pick
				</span>
			</div>
			<div id={SUGGESTIONS_ID} data-testid={T.suggestions} role="listbox">
				{suggestions.map((category, index) => (
					// The input keeps focus and drives the list with the keyboard
					// (aria-activedescendant), so an option is clicked, never focused.
					// biome-ignore lint/a11y/useKeyWithClickEvents: the input handles the keys
					<div
						key={category.id}
						id={suggestionId(category)}
						role="option"
						tabIndex={-1}
						aria-selected={index === active}
						data-testid={T.suggestion(category.id)}
						onMouseDown={(event) => event.preventDefault()}
						onClick={() => onPick(index)}
						className={cn(
							'flex cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm',
							index === active ? 'bg-accent' : 'hover:bg-accent/60',
						)}
					>
						<CategoryIcon category={category} size={24} round />
						{category.name}
						{category.kind === 'income' && (
							<span className="ml-auto text-[11.5px] text-muted-foreground">
								income
							</span>
						)}
					</div>
				))}
			</div>
		</div>
	)
}
