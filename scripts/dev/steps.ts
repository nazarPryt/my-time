import {
	type DevConfig,
	GRAFANA_URL,
	readEnvFile,
	readUnleashEnv,
	type UnleashEnv,
} from './config'
import { syncFlags } from './sync-flags'

export interface StepContext {
	log(line: string): void
	/** Runs a command from the repo root; throws when it exits non-zero. */
	run(command: string[]): Promise<void>
	/** Re-checks every second until `check` is true; throws after `timeoutMs`. */
	poll(
		what: string,
		check: () => Promise<boolean>,
		timeoutMs?: number,
	): Promise<void>
}

export interface DevStep {
	name: string
	run(context: StepContext): Promise<void>
}

/** Filled in by the steps, read by the summary and the dev servers. */
export interface RunState {
	apiEnv: Record<string, string>
	unleash?: UnleashEnv
	flags?: { total: number; created: string[] }
}

export function buildSteps(config: DevConfig, state: RunState): DevStep[] {
	const steps: DevStep[] = [
		{
			name: 'Docker daemon',
			run: ({ run }) => run(['./scripts/ensure-docker.sh']),
		},
		{
			name: '.env files',
			async run({ run }) {
				await run(['./scripts/ensure-env.sh'])
				state.apiEnv = await readEnvFile(config.apiEnvFile)
				if (config.unleash) state.unleash = readUnleashEnv(state.apiEnv)
			},
		},
		{
			name: 'Postgres',
			run: ({ run }) => run(['bun', 'run', 'docker:db']),
		},
	]
	if (config.unleash) steps.push(...unleashSteps(state))
	if (config.grafana) steps.push(grafanaStep)
	return steps
}

const grafanaStep: DevStep = {
	name: 'Grafana + Loki + Prometheus',
	async run({ run, poll }) {
		await run(['bun', 'run', 'observability:up'])
		await poll('Grafana', async () => {
			const response = await fetch(`${GRAFANA_URL}/api/health`)
			return response.ok
		})
	},
}

function unleashSteps(state: RunState): DevStep[] {
	return [
		{
			name: 'Unleash',
			run: ({ run }) => run(['bun', 'run', 'docker:unleash']),
		},
		{
			name: 'Feature flags in Unleash',
			async run({ log }) {
				if (!state.unleash) throw new Error('Unleash settings not loaded')
				state.flags = await syncFlags(state.unleash, log)
			},
		},
	]
}
