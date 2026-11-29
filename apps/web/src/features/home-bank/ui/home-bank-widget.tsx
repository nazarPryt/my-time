import { useDeleteActions } from '../model/use-delete-actions'
import { useHomeBank } from '../model/use-home-bank'
import { useHomeBankDialogs } from '../model/use-home-bank-dialogs'
import { HomeBankContent } from './home-bank-content'
import { HomeBankDialogs } from './home-bank-dialogs'

export function HomeBankWidget() {
	const bank = useHomeBank()
	const deletes = useDeleteActions()
	const dialogs = useHomeBankDialogs()

	return (
		<>
			<HomeBankContent bank={bank} deletes={deletes} dialogs={dialogs} />
			<HomeBankDialogs bank={bank} deletes={deletes} dialogs={dialogs} />
		</>
	)
}
