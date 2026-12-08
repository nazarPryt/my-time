import { useAccountTimeZone } from '@/shared/lib/account'
import { Input } from '@/shared/ui/input'
import { todayIso } from '../../../lib/month'
import type { Composer } from '../model/use-composer'
import { LEDGER_TEST_IDS as T } from '../test-ids'
import { AccountChips } from './account-chips'
import { AmountBox } from './amount-box'
import { CategoryChips } from './category-chips'
import { ComposerField } from './composer-field'
import { ComposerFooter } from './composer-footer'
import { ComposerHeader } from './composer-header'
import { ComposerKindToggle } from './composer-kind-toggle'
import { DayChips } from './day-chips'
import { FieldMessage } from './field-message'

type Props = {
	composer: Composer
	accounts: Parameters<typeof AccountChips>[0]['accounts']
	/** Beside the list (not in the phone's sheet). */
	inline: boolean
	onCancel: () => void
	onDelete: () => void
}

function blurFocused() {
	if (document.activeElement instanceof HTMLElement)
		document.activeElement.blur()
}

/** Kind, amount, category, account, day and note; Enter saves. */
export function ComposerForm({
	composer,
	accounts,
	inline,
	onCancel,
	onDelete,
}: Props) {
	const timeZone = useAccountTimeZone()

	const { draft, errors } = composer
	const editing = draft.editing !== null

	return (
		<form
			data-testid={T.composer}
			noValidate
			onSubmit={(event) => {
				event.preventDefault()
				composer.submit()
			}}
			onKeyDown={(event) => {
				if (event.key !== 'Escape') return
				composer.clear()
				blurFocused()
			}}
		>
			<ComposerHeader
				editing={editing}
				kind={draft.kind}
				inline={inline}
				onCancel={onCancel}
			/>
			<ComposerKindToggle value={draft.kind} onChange={composer.setKind} />
			<AmountBox composer={composer} inline={inline} />

			<ComposerField label="Category">
				<CategoryChips
					kind={draft.kind}
					categories={composer.categories}
					selectedId={draft.categoryId}
					onPick={composer.pickCategory}
				/>
				<FieldMessage testId={T.categoryError}>{errors.category}</FieldMessage>
			</ComposerField>

			<ComposerField label="Account">
				<AccountChips
					accounts={accounts}
					selectedId={draft.accountId}
					onPick={composer.pickAccount}
				/>
			</ComposerField>

			<ComposerField label="Date">
				<DayChips
					day={draft.day}
					today={todayIso(timeZone)}
					onPick={composer.pickDay}
				/>
			</ComposerField>

			<div className="mt-3.5">
				<Input
					data-testid={T.note}
					aria-label="Note"
					aria-invalid={!!errors.note}
					placeholder="Note (optional), e.g. weekly shop"
					autoComplete="off"
					value={draft.note}
					onChange={(event) => composer.setNote(event.target.value)}
					className="h-10"
				/>
				<FieldMessage testId={T.noteError}>{errors.note}</FieldMessage>
			</div>

			<FieldMessage testId={T.saveError}>{composer.saveError}</FieldMessage>

			<ComposerFooter
				editing={editing}
				kind={draft.kind}
				saving={composer.saving}
				inline={inline}
				onDelete={onDelete}
			/>
		</form>
	)
}
