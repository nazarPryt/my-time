import type { HomeBankLayout } from '@my-time/contracts'
import { Check } from 'lucide-react'
import { findLayout, HOME_BANK_LAYOUT_LIST } from '../layouts/registry'
import { HOME_BANK_TEST_IDS as T } from '../test-ids'

interface Props {
	value: HomeBankLayout
	onChange: (layout: HomeBankLayout) => void
}

/** One card per layout folder, with a picture of it; for the Settings page. */
export function HomeBankLayoutPicker({ value, onChange }: Props) {
	// A saved layout this build has no folder for shows the one the page really uses.
	const shown = findLayout(value).id

	return (
		<fieldset data-testid={T.layoutPicker} className="grid gap-2">
			<legend className="sr-only">Home Bank layout</legend>
			{HOME_BANK_LAYOUT_LIST.map((layout) => (
				<label
					key={layout.id}
					data-testid={T.layoutOption(layout.id)}
					className="group grid cursor-pointer grid-cols-[84px_1fr_20px] items-center gap-3 rounded-xl border border-border bg-card p-2 pr-3 transition-colors hover:bg-accent/40 sm:grid-cols-[104px_1fr_20px] has-[:checked]:border-primary has-[:checked]:bg-primary/10 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring"
				>
					<input
						type="radio"
						name="home-bank-layout"
						value={layout.id}
						checked={layout.id === shown}
						onChange={() => onChange(layout.id)}
						className="sr-only"
					/>
					<img
						src={layout.thumbnail}
						alt=""
						className="h-14 w-21 rounded-md border border-border object-cover object-left-top sm:h-16 sm:w-26"
					/>
					<span className="min-w-0">
						<span className="block text-sm font-semibold text-foreground">
							{layout.name}
						</span>
						<span className="mt-0.5 block text-xs leading-snug text-muted-foreground">
							{layout.description}
						</span>
					</span>
					<span
						aria-hidden
						className="grid size-[18px] place-items-center rounded-full border-[1.5px] border-input text-primary-foreground group-has-[:checked]:border-primary group-has-[:checked]:bg-primary"
					>
						<Check
							size={12}
							strokeWidth={3}
							className="opacity-0 group-has-[:checked]:opacity-100"
						/>
					</span>
				</label>
			))}
		</fieldset>
	)
}
