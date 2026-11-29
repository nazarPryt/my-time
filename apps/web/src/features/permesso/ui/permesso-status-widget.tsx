import { usePermesso } from '../model/use-permesso'
import { useTelegramConnection } from '../model/use-telegram-connection'
import { PERMESSO_TEST_IDS } from '../test-ids'
import { DangerZone } from './danger-zone'
import { HistorySection } from './history-section'
import { PermessoSkeleton } from './permesso-skeleton'
import { PracticeNumberSection } from './practice-number-section'
import { ScheduleSection } from './schedule-section'
import { StatusCard } from './status-card'
import { TelegramCard } from './telegram-card'

export function PermessoStatusWidget() {
	const {
		status,
		loading,
		history,
		historyLoading,
		error,
		submitting,
		savePracticeNumber,
		updatingSchedule,
		pendingCheckHour,
		updateCheckHours,
		checking,
		check,
		resettingAll,
		resetAll,
	} = usePermesso()
	const telegram = useTelegramConnection()

	const errorLine = error && (
		<p
			data-testid={PERMESSO_TEST_IDS.error}
			className="text-sm text-destructive"
		>
			{error}
		</p>
	)

	if (loading) {
		return (
			<>
				<PermessoSkeleton />
				{errorLine}
			</>
		)
	}

	if (!status) return errorLine

	// Only the practice number shows until one is saved.
	const hasNumber = Boolean(status.practiceNumber)

	return (
		<>
			{hasNumber && (
				<StatusCard status={status} checking={checking} onCheck={check} />
			)}
			{hasNumber && (
				<TelegramCard
					status={status}
					connecting={telegram.connecting}
					disconnecting={telegram.disconnecting}
					error={telegram.error}
					onConnect={telegram.connect}
					onDisconnect={telegram.disconnect}
				/>
			)}
			<PracticeNumberSection
				defaultValue={status.practiceNumber ?? ''}
				submitting={submitting}
				onSave={savePracticeNumber}
			/>
			{hasNumber && (
				<ScheduleSection
					checkHours={status.checkHours}
					disabled={updatingSchedule}
					pendingHour={pendingCheckHour}
					onChange={updateCheckHours}
				/>
			)}
			{hasNumber && <DangerZone resetting={resettingAll} onReset={resetAll} />}
			{hasNumber && (
				<HistorySection history={history} loading={historyLoading} />
			)}
			{errorLine}
		</>
	)
}
