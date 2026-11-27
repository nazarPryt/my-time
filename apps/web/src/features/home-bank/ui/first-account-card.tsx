import { PiggyBank } from 'lucide-react'
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from '@/shared/ui/card'
import { useHomeBankActions } from '../model/store'
import { HOME_BANK_TEST_IDS } from '../test-ids'
import { AccountForm } from './account-form'

export function FirstAccountCard() {
	const { createAccount } = useHomeBankActions()

	return (
		<Card data-testid={HOME_BANK_TEST_IDS.firstAccount}>
			<CardHeader>
				<CardTitle className="flex items-center gap-2">
					<PiggyBank size={16} className="text-muted-foreground shrink-0" />
					Create your first account
				</CardTitle>
				<CardDescription>
					An account is a place your money lives, like a card or a cash wallet.
					Enter what it holds today; later entries add to or take from it.
				</CardDescription>
			</CardHeader>
			<CardContent>
				<AccountForm submitLabel="Create account" onSave={createAccount} />
			</CardContent>
		</Card>
	)
}
