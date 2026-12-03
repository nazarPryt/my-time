import type { HomeBankLayout } from '@my-time/contracts'
import { useHomeBank } from '../model/use-home-bank'
import { HomeBankContent } from './home-bank-content'

interface Props {
	/** The layout chosen in Settings; null while the setting loads. */
	layout: HomeBankLayout | null
}

export function HomeBankWidget({ layout }: Props) {
	const bank = useHomeBank()

	return <HomeBankContent bank={bank} layout={layout} />
}
