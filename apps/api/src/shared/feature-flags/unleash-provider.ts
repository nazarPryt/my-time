import type { FeatureFlag } from '@my-time/contracts'
import { InMemStorageProvider, Unleash, UnleashEvents } from 'unleash-client'
import { APP_VERSION } from '../app-version'
import { logger } from '../logger'
import { featureFlagProviderUp, featureFlagUpdatesTotal } from '../metrics'
import type { FeatureFlagProvider, FlagContext } from './types'

const REFRESH_INTERVAL_MS = 5_000
const FIRST_SYNC_TIMEOUT_MS = 5_000

type UnleashProviderOptions = {
	url: string
	apiToken: string
	refreshIntervalMs?: number
}

/** The only file that imports the Unleash SDK. */
export class UnleashFeatureFlagProvider implements FeatureFlagProvider {
	readonly name = 'unleash' as const
	private readonly listeners = new Set<() => void>()
	private client: Unleash | undefined
	private reachable: boolean | undefined
	private firstResult: (() => void) | undefined

	constructor(private readonly options: UnleashProviderOptions) {}

	// Before the first sync every flag is off; during an outage the SDK keeps
	// the last definitions it received.
	isEnabled(flag: FeatureFlag, ctx: FlagContext): boolean {
		return this.client?.isEnabled(flag, { userId: ctx.userId }, false) ?? false
	}

	onChange(listener: () => void): () => void {
		this.listeners.add(listener)
		return () => this.listeners.delete(listener)
	}

	async start(): Promise<void> {
		featureFlagProviderUp.set({ provider: this.name }, 0)
		const client = new Unleash({
			url: this.options.url,
			appName: 'my-time-api',
			instanceId: `my-time-api-${APP_VERSION}`,
			customHeaders: { Authorization: this.options.apiToken },
			refreshInterval: this.options.refreshIntervalMs ?? REFRESH_INTERVAL_MS,
			disableMetrics: true,
			// No backup file: a stale file must never turn a flag on after a restart.
			storageProvider: new InMemStorageProvider(),
			skipInstanceCountWarning: true,
		})
		this.client = client

		client.on(UnleashEvents.Changed, () => {
			this.markReachable()
			featureFlagUpdatesTotal.inc({ provider: this.name, source: 'poll' })
			logger.info(
				{ provider: this.name, source: 'poll' },
				'feature flags updated',
			)
			for (const listener of this.listeners) listener()
		})
		client.on(UnleashEvents.Unchanged, () => this.markReachable())
		// `changed` fires before the first definitions are stored; `synchronized` after.
		client.once(UnleashEvents.Synchronized, () => this.firstResult?.())
		// Network failures and rejected tokens arrive as errors.
		client.on(UnleashEvents.Error, (err: unknown) => this.markUnreachable(err))
		// 404/429/5xx arrive as "<url> responded <status>. Backing off" warnings.
		client.on(UnleashEvents.Warn, (msg: unknown) => {
			if (typeof msg === 'string' && / responded /.test(msg))
				this.markUnreachable(new Error(msg))
			else logger.debug({ provider: this.name, msg }, 'unleash sdk warning')
		})

		await this.waitForFirstResult()
		logger.info(
			{ provider: this.name, synchronized: client.isSynchronized() },
			'feature flag provider started',
		)
	}

	async stop(): Promise<void> {
		this.listeners.clear()
		this.client?.destroy()
		this.client = undefined
	}

	// Lets the first requests after boot see real flags without blocking boot on an outage.
	private waitForFirstResult(): Promise<void> {
		return new Promise((resolve) => {
			const timer = setTimeout(done, FIRST_SYNC_TIMEOUT_MS)
			const self = this
			function done() {
				clearTimeout(timer)
				self.firstResult = undefined
				resolve()
			}
			this.firstResult = done
		})
	}

	private markReachable() {
		featureFlagProviderUp.set({ provider: this.name }, 1)
		if (this.reachable === false)
			logger.info({ provider: this.name }, 'feature flag provider recovered')
		this.reachable = true
	}

	// The SDK emits an error on every failed poll; log only the transition.
	private markUnreachable(err: unknown) {
		this.firstResult?.()
		featureFlagProviderUp.set({ provider: this.name }, 0)
		if (this.reachable !== false)
			logger.error(
				{ provider: this.name, err },
				'feature flag provider unreachable',
			)
		this.reachable = false
	}
}
