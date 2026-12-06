import {
	gmtOffsetLabel,
	timeZoneNames,
} from '@my-time/client-features/time-zone'
import { useMemo } from 'react'
import {
	Combobox,
	ComboboxContent,
	ComboboxEmpty,
	ComboboxInput,
	ComboboxItem,
	ComboboxList,
} from '@/shared/ui/combobox'
import { USER_SETTINGS_TEST_IDS as T } from '../test-ids'

type Props = {
	value: string
	/** This device's timezone: listed, like `value`, even if only an alias here. */
	device: string
	disabled: boolean
	onChange: (timeZone: string) => void
}

/** Searchable list of every timezone, with its current GMT offset. */
export function TimeZonePicker({ value, device, disabled, onChange }: Props) {
	const names = useMemo(() => timeZoneNames([value, device]), [value, device])

	return (
		<Combobox
			items={names}
			value={value}
			disabled={disabled}
			onValueChange={(next) => {
				if (next && next !== value) onChange(next)
			}}
		>
			<ComboboxInput
				data-testid={T.timeZonePicker}
				placeholder="Search a city or region"
				aria-label="Timezone"
				disabled={disabled}
				className="w-full"
			/>
			<ComboboxContent>
				<ComboboxEmpty>No timezone matches.</ComboboxEmpty>
				<ComboboxList>
					{(name: string) => (
						<ComboboxItem
							key={name}
							value={name}
							data-testid={T.timeZoneOption(name)}
						>
							<span className="truncate">{name}</span>
							<span className="ml-auto text-xs text-muted-foreground">
								{gmtOffsetLabel(name)}
							</span>
						</ComboboxItem>
					)}
				</ComboboxList>
			</ComboboxContent>
		</Combobox>
	)
}
