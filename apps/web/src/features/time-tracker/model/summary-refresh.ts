import type { TodaySummaryResponse } from '@my-time/contracts'
import type { SessionSyncState } from '@my-time/session-sync'
import { fetchTodaySummary } from '../api/api'

/** Where an accepted read goes, and where a failed one is reported. */
export interface SummaryTarget {
	apply(summary: TodaySummaryResponse): void
	fail(message: string): void
}

/** Coalesce changes, discard stale reads, and keep each mount's work isolated. */
export function createSummaryRefresh(
	sync: SessionSyncState,
	target: SummaryTarget,
): (signal?: AbortSignal) => Promise<void> {
	const owner = sync.checkpoint()
	let pending = false
	let running: Promise<void> | undefined

	async function readSummary(signal?: AbortSignal): Promise<void> {
		const checkpoint = sync.checkpoint()
		try {
			const { data, error } = await fetchTodaySummary(signal)
			if (signal?.aborted || !sync.isSameLifetime(checkpoint)) return
			if (!sync.isCurrent(checkpoint)) {
				pending = true
				return
			}
			if (error || !data) throw new Error('Summary unavailable')
			target.apply(data)
		} catch {
			if (!signal?.aborted && sync.isCurrent(checkpoint)) {
				target.fail(
					'Unable to refresh today’s statistics. Your last confirmed session is still shown.',
				)
			}
		}
	}

	async function drain(signal?: AbortSignal): Promise<void> {
		while (pending && !signal?.aborted && sync.isSameLifetime(owner)) {
			pending = false
			await readSummary(signal)
		}
	}

	return async (signal) => {
		if (signal?.aborted || !sync.isSameLifetime(owner)) return
		pending = true
		do {
			running ??= drain(signal).finally(() => {
				running = undefined
			})
			await running
		} while (pending && !signal?.aborted && sync.isSameLifetime(owner))
	}
}
