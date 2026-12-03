import { CornerDownLeft, Trash2, X } from 'lucide-react'
import type { CSSProperties } from 'react'
import { Button } from '@/shared/ui/button'
import type { CommandBarState } from '../model/use-command-bar'
import { COMMAND_TEST_IDS as T } from '../test-ids'
import { CommandExamples } from './command-examples'
import { CommandPreview } from './command-preview'
import { Kbd } from './kbd'
import { SUGGESTIONS_ID, SuggestionList, suggestionId } from './suggestion-list'

/** A gradient border: the card inside, the colours on the border. */
function border(from: string, to: string): CSSProperties {
	return {
		background: `linear-gradient(var(--card), var(--card)) padding-box, linear-gradient(90deg, ${from}, ${to}) border-box`,
	}
}

const BORDER = border(
	'color-mix(in oklch, var(--chart-2) 60%, transparent)',
	'color-mix(in oklch, oklch(0.792 0.209 151.711) 40%, transparent)',
)
const EDITING_BORDER = border(
	'oklch(0.87 0.15 98 / 0.8)',
	'oklch(0.72 0.17 40 / 0.6)',
)

function submitLabel(bar: CommandBarState): string {
	if (bar.editing) return 'Save'
	if (bar.line.kind.kind === 'income') return 'Add income'
	return 'Add'
}

function UnderBar({ bar }: { bar: CommandBarState }) {
	if (bar.line.empty)
		return <CommandExamples examples={bar.examples} onTry={bar.tryLine} />
	return <CommandPreview line={bar.line} today={bar.today} />
}

/**
 * One line to add (or edit) a transaction, read live into chips below it.
 * On a phone it docks at the bottom of the screen, chips above the line.
 */
export function CommandBar({ bar }: { bar: CommandBarState }) {
	const { editing, suggestions, active } = bar
	const activeSuggestion = suggestions[active]

	return (
		<section
			aria-label="Add a transaction"
			className="fixed inset-x-0 bottom-0 z-30 flex flex-col-reverse gap-2 border-t border-border bg-background/90 px-3 pt-2.5 pb-[calc(0.875rem+env(safe-area-inset-bottom))] backdrop-blur-md md:relative md:inset-auto md:z-20 md:mb-5 md:flex-col md:gap-2.5 md:border-0 md:bg-transparent md:p-0 md:backdrop-blur-none"
		>
			<form
				ref={bar.formRef}
				data-testid={T.bar}
				data-editing={editing !== null}
				onSubmit={bar.submit}
				autoComplete="off"
				style={editing ? EDITING_BORDER : BORDER}
				className="flex h-13.5 items-center gap-2 rounded-[14px] border border-transparent pr-2 pl-3.5 transition-shadow focus-within:shadow-[0_0_0_4px_color-mix(in_oklch,var(--chart-2)_18%,transparent),0_20px_50px_-20px_color-mix(in_oklch,var(--primary)_70%,transparent)] md:h-15.5 md:gap-3 md:rounded-2xl md:pr-3 md:pl-4.5"
			>
				<span aria-hidden className="font-mono text-lg font-bold text-chart-2">
					›
				</span>
				<input
					ref={bar.inputRef}
					data-testid={T.input}
					value={bar.text}
					onChange={(event) => bar.change(event.target.value)}
					onKeyDown={bar.onKeyDown}
					onFocus={bar.onFocus}
					onBlur={bar.onBlur}
					readOnly={bar.saving}
					placeholder="12.50 groceries cash yesterday weekly shop"
					aria-label="Transaction, like 12.50 groceries cash yesterday weekly shop"
					role="combobox"
					aria-autocomplete="list"
					aria-expanded={suggestions.length > 0}
					aria-controls={SUGGESTIONS_ID}
					aria-activedescendant={
						activeSuggestion ? suggestionId(activeSuggestion) : undefined
					}
					enterKeyHint={editing ? 'done' : 'send'}
					spellCheck={false}
					autoCapitalize="off"
					autoCorrect="off"
					className="h-full min-w-0 flex-1 bg-transparent font-mono text-base tracking-tight text-foreground outline-none placeholder:text-muted-foreground/55 md:text-[19px]"
				/>
				{editing && (
					<>
						<span
							data-testid={T.editing}
							className="hidden whitespace-nowrap rounded-md bg-yellow-500/12 px-2 py-0.5 text-[11px] font-semibold text-yellow-700 lg:inline dark:text-yellow-300"
						>
							EDITING ·{' '}
							<Kbd className="h-4 border-current/30 text-current">Esc</Kbd> to
							cancel
						</span>
						<Button
							type="button"
							variant="ghost"
							size="icon-sm"
							data-testid={T.cancelEdit}
							aria-label="Cancel editing"
							onClick={bar.cancel}
							className="lg:hidden"
						>
							<X />
						</Button>
						<Button
							type="button"
							variant="ghost"
							size="icon-sm"
							data-testid={T.deleteEditing}
							aria-label="Delete this transaction"
							onClick={bar.removeEditing}
							className="text-muted-foreground hover:text-destructive"
						>
							<Trash2 />
						</Button>
					</>
				)}
				<Button
					type="submit"
					data-testid={T.submit}
					disabled={!bar.line.entry}
					isLoading={bar.saving}
					aria-label={submitLabel(bar)}
					className="h-10 rounded-[11px] px-3.5 md:px-3.5"
				>
					<CornerDownLeft />
					<span className="hidden md:inline">{submitLabel(bar)}</span>
				</Button>
			</form>

			<div className="min-h-7.5 md:px-1">
				<UnderBar bar={bar} />
			</div>

			{bar.saveError && (
				<p
					data-testid={T.saveError}
					role="alert"
					className="text-sm text-destructive md:px-1"
				>
					{bar.saveError}
				</p>
			)}

			<SuggestionList
				suggestions={suggestions}
				active={active}
				onPick={bar.pick}
			/>
		</section>
	)
}
