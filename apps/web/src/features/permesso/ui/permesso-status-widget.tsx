import { usePermesso } from '../model/use-permesso'
import { useTelegramConnection } from '../model/use-telegram-connection'
import { PERMESSO_TEST_IDS } from '../test-ids'
import { DangerZone } from './danger-zone'
import { HistorySection } from './history-section'
import { PermessoLayout } from './permesso-layout'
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

	return (
		<PermessoLayout data-testid={PERMESSO_TEST_IDS.page}>
			{loading ? (
				<PermessoSkeleton />
			) : (
				status && (
					<>
						{status.practiceNumber && (
							<StatusCard status={status} checking={checking} onCheck={check} />
						)}

						{status.practiceNumber && (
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

						{status.practiceNumber && (
							<ScheduleSection
								checkHours={status.checkHours}
								disabled={updatingSchedule}
								pendingHour={pendingCheckHour}
								onChange={updateCheckHours}
							/>
						)}

						{status.practiceNumber && (
							<DangerZone resetting={resettingAll} onReset={resetAll} />
						)}

						{status.practiceNumber && (
							<HistorySection history={history} loading={historyLoading} />
						)}
					</>
				)
			)}

			{error && (
				<p
					data-testid={PERMESSO_TEST_IDS.error}
					className="text-sm text-destructive"
				>
					{error}
				</p>
			)}
		</PermessoLayout>
	)
}
