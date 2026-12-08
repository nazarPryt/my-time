import type { FeatureFlag } from '@my-time/contracts'
import type { FeatureFlagProvider, FlagContext } from './types'

type MemoryFlagRule = 'all' | Set<string>

/** Flags held in memory: for tests and local dev without Unleash. */
export class MemoryFeatureFlagProvider implements FeatureFlagProvider {
	readonly name = 'memory' as const
	private readonly rules = new Map<FeatureFlag, MemoryFlagRule>()
	private readonly listeners = new Set<() => void>()

	constructor(enabledForEveryone: readonly FeatureFlag[] = []) {
		for (const flag of enabledForEveryone) this.rules.set(flag, 'all')
	}

	isEnabled(flag: FeatureFlag, ctx: FlagContext): boolean {
		const rule = this.rules.get(flag)
		if (!rule) return false
		return rule === 'all' || rule.has(ctx.userId)
	}

	/** Turns a flag on for everyone, or only for the given user ids. */
	enable(flag: FeatureFlag, userIds?: readonly string[]): void {
		this.rules.set(flag, userIds ? new Set(userIds) : 'all')
		this.notify()
	}

	disable(flag: FeatureFlag): void {
		this.rules.delete(flag)
		this.notify()
	}

	reset(): void {
		this.rules.clear()
		this.notify()
	}

	onChange(listener: () => void): () => void {
		this.listeners.add(listener)
		return () => this.listeners.delete(listener)
	}

	async start(): Promise<void> {}

	async stop(): Promise<void> {
		this.listeners.clear()
	}

	private notify() {
		for (const listener of this.listeners) listener()
	}
}
