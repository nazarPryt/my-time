import { Delete } from 'lucide-react'
import { type AmountKey, KEYPAD_KEYS } from '../lib/amount-input'
import { WALLET_TEST_IDS as W } from '../test-ids'

const NAMES: Partial<Record<AmountKey, string>> = {
	'.': 'Decimal point',
	backspace: 'Delete last digit',
}

function KeyLabel({ amountKey }: { amountKey: AmountKey }) {
	if (amountKey === 'backspace') return <Delete className="size-[22px]" />
	return amountKey
}

/** 0–9, a point and backspace, for phones and touch screens; a computer types instead. */
export function Keypad({ onPress }: { onPress: (key: AmountKey) => void }) {
	return (
		<div
			data-testid={W.keypad}
			className="mt-3 grid grid-cols-3 gap-1.5 md:pointer-fine:hidden"
		>
			{KEYPAD_KEYS.map((key) => (
				<button
					key={key}
					type="button"
					data-testid={W.key(key)}
					aria-label={NAMES[key] ?? key}
					onClick={() => onPress(key)}
					className="grid h-[50px] place-items-center rounded-xl bg-white/5 text-[22px] font-medium transition-colors outline-none select-none focus-visible:ring-[3px] focus-visible:ring-ring/50 active:bg-white/12"
				>
					<KeyLabel amountKey={key} />
				</button>
			))}
		</div>
	)
}
