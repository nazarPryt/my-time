import { homedir, tmpdir } from 'node:os'
import { resolve } from 'node:path'

export const QUIZ_URL = 'http://localhost:5174/remotes/english-quiz/'
// docker-compose.observability.yml
export const GRAFANA_URL = 'http://localhost:3001'
export const GRAFANA_LOGIN = 'admin / admin'
export const UNLEASH_PROJECT = 'default'
export const UNLEASH_ENVIRONMENT = 'development'

const UNLEASH_ENV_KEYS = [
	'UNLEASH_URL',
	'UNLEASH_API_TOKEN',
	'UNLEASH_ADMIN_USER',
	'UNLEASH_ADMIN_PASSWORD',
] as const

export interface UnleashEnv {
	/** The UI and admin API, e.g. http://localhost:4242 */
	url: string
	username: string
	password: string
}

/** Unleash settings from apps/api/.env; throws naming every missing one. */
export function readUnleashEnv(env: Record<string, string>): UnleashEnv {
	const missing = UNLEASH_ENV_KEYS.filter((key) => !env[key])
	if (missing.length > 0)
		throw new Error(
			`apps/api/.env is missing ${missing.join(', ')} (see apps/api/.env.example)`,
		)
	return {
		// UNLEASH_URL is the client API (…/api/); the UI lives one level up.
		url: env.UNLEASH_URL.replace(/\/api\/?$/, '').replace(/\/$/, ''),
		username: env.UNLEASH_ADMIN_USER,
		password: env.UNLEASH_ADMIN_PASSWORD,
	}
}

export const DEV_PORTS = [
	{ port: 3000, use: 'API' },
	{ port: 5173, use: 'web app' },
	{ port: 5174, use: 'english quiz' },
	{ port: 9464, use: 'API metrics' },
]

const OPTIONS = {
	'--unleash': 'read feature flags from a local Unleash instead of memory',
	'--grafana':
		'also start Grafana + Loki + Prometheus watching the dev servers',
} as const

export const USAGE = `Usage: bun scripts/dev.ts [--unleash] [--grafana]

${Object.entries(OPTIONS)
	.map(([flag, text]) => `  ${flag.padEnd(10)} ${text}`)
	.join('\n')}`

export interface DevOptions {
	unleash: boolean
	grafana: boolean
}

/** Undefined when the arguments are not understood. */
export function parseArgs(args: string[]): DevOptions | undefined {
	if (args.some((arg) => !(arg in OPTIONS))) return undefined
	return {
		unleash: args.includes('--unleash'),
		grafana: args.includes('--grafana'),
	}
}

export interface DevConfig extends DevOptions {
	root: string
	apiEnvFile: string
	logDir: string
	timingsFile: string
}

export function createConfig(root: string, options: DevOptions): DevConfig {
	return {
		root,
		...options,
		apiEnvFile: resolve(root, 'apps/api/.env'),
		logDir: resolve(tmpdir(), 'my-time-dev-logs'),
		timingsFile: resolve(homedir(), '.cache/my-time-dev/timings.json'),
	}
}

// KEY=value lines; blank lines and # comments skipped, surrounding quotes removed.
export async function readEnvFile(
	file: string,
): Promise<Record<string, string>> {
	const env: Record<string, string> = {}
	for (const line of (await Bun.file(file).text()).split('\n')) {
		const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/)
		if (!match) continue
		env[match[1]] = match[2].trim().replace(/^(['"])(.*)\1$/, '$2')
	}
	return env
}
