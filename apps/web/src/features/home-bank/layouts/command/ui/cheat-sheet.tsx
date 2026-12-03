import { Send } from 'lucide-react'
import { COMMAND_TEST_IDS as T } from '../test-ids'
import { Eyebrow } from './eyebrow'

const LINES = [
	['12.50 groceries', 'an expense from your default account'],
	['+2450 salary', '+, in or an income category makes it income'],
	['9.80 resta cash', 'first letters are enough; then an account'],
	['45 groc yesterday', 'today, yesterday, a weekday or 24/11'],
	['… weekly shop', 'anything after that is the note'],
] as const

function Code({ children }: { children: string }) {
	return (
		<code className="rounded-[5px] bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">
			{children}
		</code>
	)
}

/** The grammar of the bar, by example. */
export function CheatSheet() {
	return (
		<section
			data-testid={T.cheatSheet}
			aria-label="How to type it"
			className="rounded-xl border border-border bg-card p-4"
		>
			<Eyebrow>How to type it</Eyebrow>
			<dl className="mt-2.5 grid gap-2 text-[12.5px]">
				{LINES.map(([line, meaning]) => (
					<div key={line} className="grid justify-items-start gap-0.5">
						<dt>
							<Code>{line}</Code>
						</dt>
						<dd className="text-muted-foreground">{meaning}</dd>
					</div>
				))}
			</dl>
			<p className="mt-3.5 flex items-start gap-2 border-t border-border pt-3 text-[12.5px] text-muted-foreground">
				<Send aria-hidden className="mt-0.5 size-3.5 shrink-0" />
				<span>
					Telegram reads amount, category and account the same way:{' '}
					<Code>/out 12.50 groceries cash</Code>
				</span>
			</p>
		</section>
	)
}
