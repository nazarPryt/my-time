import { PiggyBank } from 'lucide-react'
import { HOME_BANK_TEST_IDS } from '../test-ids'

// Placeholder behind the `home-bank` flag until the real feature lands.
export function HomeBankPage() {
	return (
		<div data-testid={HOME_BANK_TEST_IDS.page} className="h-full flex flex-col">
			<header className="h-14 flex items-center px-4 sm:px-8 border-b border-border shrink-0">
				<h1 className="text-sm font-semibold text-foreground tracking-tight">
					Home Bank
				</h1>
			</header>

			<div className="flex-1 overflow-auto p-4 sm:p-8">
				<div className="max-w-md rounded-xl border border-dashed border-border bg-card p-6 flex items-start gap-4">
					<PiggyBank
						strokeWidth={1.75}
						className="size-6 shrink-0 text-muted-foreground"
					/>
					<div>
						<p className="text-sm font-semibold text-foreground">Coming soon</p>
						<p className="mt-1 text-xs text-muted-foreground leading-relaxed">
							Track income and expenses per account. You see this page because
							the home-bank feature flag is on for your account.
						</p>
					</div>
				</div>
			</div>
		</div>
	)
}
