import type { HomeBankLayout } from '@my-time/contracts'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/shared/ui/tooltip'
import { findLayout, HOME_BANK_LAYOUT_LIST } from '../layouts/registry'
import { HOME_BANK_TEST_IDS as T } from '../test-ids'

interface Props {
	value: HomeBankLayout
	onChange: (layout: HomeBankLayout) => void
}

/**
 * One icon button per layout folder, for the Home Bank page header. They are
 * radio buttons, so arrow keys step through the layouts.
 */
export function HomeBankLayoutSwitcher({ value, onChange }: Props) {
	// A saved layout this build has no folder for shows the one the page really uses.
	const shown = findLayout(value).id

	return (
		<fieldset
			data-testid={T.layoutSwitcher}
			className="flex items-center gap-0.5 rounded-lg border border-border bg-card p-0.5"
		>
			<legend className="sr-only">Home Bank layout</legend>
			{HOME_BANK_LAYOUT_LIST.map((layout) => {
				const Icon = layout.icon
				return (
					<Tooltip key={layout.id}>
						<TooltipTrigger asChild>
							<label
								data-testid={T.layoutSwitch(layout.id)}
								className="grid size-7 cursor-pointer place-items-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground has-[:checked]:bg-primary/15 has-[:checked]:text-primary has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring"
							>
								<input
									type="radio"
									name="home-bank-layout-switch"
									value={layout.id}
									aria-label={layout.name}
									checked={layout.id === shown}
									onChange={() => onChange(layout.id)}
									className="sr-only"
								/>
								<Icon size={15} aria-hidden />
							</label>
						</TooltipTrigger>
						<TooltipContent side="bottom">{layout.name}</TooltipContent>
					</Tooltip>
				)
			})}
		</fieldset>
	)
}
