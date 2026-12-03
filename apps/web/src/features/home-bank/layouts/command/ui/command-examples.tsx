import { COMMAND_TEST_IDS as T } from '../test-ids'
import { Kbd } from './kbd'

interface Props {
	examples: string[]
	onTry: (line: string) => void
}

/** Lines to try while the bar is empty. */
export function CommandExamples({ examples, onTry }: Props) {
	return (
		<div
			data-testid={T.examples}
			className="flex items-center gap-2 overflow-x-auto text-[12.5px] text-muted-foreground [scrollbar-width:none] md:flex-wrap"
		>
			<span className="hidden md:inline">Try</span>
			{examples.map((example) => (
				<button
					key={example}
					type="button"
					data-testid={T.example(example)}
					onClick={() => onTry(example)}
					className="shrink-0 whitespace-nowrap rounded-md border border-border bg-foreground/[0.03] px-2 py-1 font-mono text-xs text-foreground outline-none transition-colors hover:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
				>
					{example}
				</button>
			))}
			<span className="ml-auto hidden items-center gap-1.5 md:inline-flex">
				Press <Kbd>/</Kbd> to start typing
			</span>
		</div>
	)
}
