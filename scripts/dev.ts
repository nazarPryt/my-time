import { resolve } from 'node:path'
import { createConfig, parseArgs, USAGE } from './dev/config'
import { runDev } from './dev/run-dev'

// `bun run dev` (flags in memory) and `bun run dev:unleash` (flags from a local
// Unleash): set up Docker, .env and Postgres with a live step list, then run
// api + web + english quiz. apps/api/.env is never changed.
const options = parseArgs(process.argv.slice(2))
if (!options) {
	console.error(USAGE)
	process.exit(2)
}
const root = resolve(import.meta.dir, '..')
process.exit(await runDev(createConfig(root, options)))
