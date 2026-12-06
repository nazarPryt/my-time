import {
	describeTimeZone,
	describeTimeZones,
	inTimeZone,
	matchesTimeZone,
	type TimeZoneInfo,
	timeZoneNames,
} from '@my-time/client-features/time-zone'
import { format } from 'date-fns'
import { Globe } from 'lucide-react'
import { useMemo } from 'react'
import {
	Combobox,
	ComboboxCollection,
	ComboboxContent,
	ComboboxEmpty,
	ComboboxGroup,
	ComboboxInput,
	ComboboxItem,
	ComboboxLabel,
	ComboboxList,
	ComboboxTrigger,
} from '@/shared/ui/combobox'
import { USER_SETTINGS_TEST_IDS as T } from '../test-ids'

type Props = {
	value: string
	/** This device's timezone: offered first, and listed even if only an alias here. */
	device: string
	now: Date
	disabled: boolean
	onChange: (timeZone: string) => void
}

type ZoneGroup = { label: string; items: string[] }

function clock(now: Date, timeZone: string): string {
	return format(inTimeZone(now, timeZone), 'HH:mm')
}

function subtitle(zone: TimeZoneInfo): string {
	return [zone.region, zone.description].filter(Boolean).join(' · ')
}

/**
 * The account's timezone as a row (city, name, offset, time there) that
 * opens a searchable list: by city, region, "Pacific Time", "EST" or "+5:30".
 */
export function TimeZonePicker({
	value,
	device,
	now,
	disabled,
	onChange,
}: Props) {
	const zones = useMemo(
		() => describeTimeZones(timeZoneNames([value, device])),
		[value, device],
	)
	const byName = useMemo(
		() => new Map(zones.map((zone) => [zone.name, zone])),
		[zones],
	)
	const groups = useMemo<ZoneGroup[]>(
		() => [
			{ label: 'This device', items: [device] },
			{
				label: 'All timezones',
				items: zones.map((zone) => zone.name).filter((name) => name !== device),
			},
		],
		[zones, device],
	)
	const current = byName.get(value) ?? describeTimeZone(value)

	function zoneOf(name: string): TimeZoneInfo {
		return byName.get(name) ?? describeTimeZone(name)
	}

	return (
		<Combobox
			items={groups}
			value={value}
			disabled={disabled}
			filter={(name: string, query: string) =>
				matchesTimeZone(zoneOf(name), query)
			}
			itemToStringLabel={(name: string) => zoneOf(name).city}
			onValueChange={(next: string | null) => {
				if (next && next !== value) onChange(next)
			}}
		>
			<ComboboxTrigger
				data-testid={T.timeZonePicker}
				data-time-zone={value}
				aria-label={`Timezone: ${current.city}, ${current.offset}. Change`}
				className="flex w-full items-center gap-3 rounded-t-lg px-3 py-3 text-left outline-none transition-colors hover:bg-muted/50 focus-visible:ring-[3px] focus-visible:ring-ring/50 data-disabled:cursor-not-allowed data-disabled:opacity-60 data-popup-open:bg-muted/50"
			>
				<span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
					<Globe size={18} strokeWidth={1.75} />
				</span>
				<span className="min-w-0 flex-1">
					<span className="block truncate text-sm font-medium text-foreground">
						{current.city}
					</span>
					<span className="block truncate text-xs text-muted-foreground">
						{[current.description, current.offset].filter(Boolean).join(' · ')}
					</span>
				</span>
				<span className="shrink-0 text-right tabular-nums">
					<span className="block text-sm font-medium text-foreground">
						{clock(now, value)}
					</span>
					<span className="block text-xs text-muted-foreground">
						{format(inTimeZone(now, value), 'EEE d MMM')}
					</span>
				</span>
			</ComboboxTrigger>
			<ComboboxContent className="min-w-72">
				<ComboboxInput
					data-testid={T.timeZoneSearch}
					placeholder="City, timezone or GMT+1"
					aria-label="Search timezones"
					showTrigger={false}
				/>
				<ComboboxEmpty>No timezone matches.</ComboboxEmpty>
				<ComboboxList>
					{(group: ZoneGroup) => (
						<ComboboxGroup key={group.label} items={group.items}>
							<ComboboxLabel>{group.label}</ComboboxLabel>
							<ComboboxCollection>
								{(name: string) => (
									<TimeZoneOption key={name} zone={zoneOf(name)} now={now} />
								)}
							</ComboboxCollection>
						</ComboboxGroup>
					)}
				</ComboboxList>
			</ComboboxContent>
		</Combobox>
	)
}

function TimeZoneOption({ zone, now }: { zone: TimeZoneInfo; now: Date }) {
	return (
		<ComboboxItem
			value={zone.name}
			data-testid={T.timeZoneOption(zone.name)}
			className="items-start gap-3 py-2"
		>
			<span className="min-w-0 flex-1">
				<span className="block truncate">{zone.city}</span>
				<span className="block truncate text-xs text-muted-foreground">
					{subtitle(zone)}
				</span>
			</span>
			<span className="shrink-0 text-right text-xs tabular-nums">
				<span className="block text-foreground">{clock(now, zone.name)}</span>
				<span className="block text-muted-foreground">{zone.offset}</span>
			</span>
		</ComboboxItem>
	)
}
