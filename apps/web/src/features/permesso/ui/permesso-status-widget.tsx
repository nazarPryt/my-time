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

	return (
		<div data-testid={PERMESSO_TEST_IDS.page} className="h-full flex flex-col">
			<header className="h-14 flex items-center px-4 sm:px-8 border-b border-border shrink-0">
				<h1 className="text-sm font-semibold text-foreground tracking-tight">
					Permesso Status
				</h1>
			</header>

			<div className="flex-1 overflow-auto p-4 sm:p-8">
				<div className="max-w-lg mx-auto space-y-4 sm:space-y-6 max-sm:[&_[data-slot=card]]:py-5 max-sm:[&_[data-slot=card]]:gap-4 max-sm:[&_[data-slot=card-header]]:px-4 max-sm:[&_[data-slot=card-content]]:px-4">
					{loading ? (
						<PermessoSkeleton />
					) : (
						status && (
							<>
								{status.practiceNumber && (
									<StatusCard
										status={status}
										checking={checking}
										onCheck={check}
									/>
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
				</div>
			</div>
		</div>
	)
}
