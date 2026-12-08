import {
	checkPorts,
	createStates,
	createTui,
	drawBox,
	formatDuration,
	formatFailures,
	InterruptGuard,
	lastLine,
	link,
	type PipelineOutcome,
	ProcessRunner,
	paint,
	readLogTail,
	readTimings,
	reportInterrupt,
	resetLogDir,
	runPipeline,
	type StepState,
	stepLogPath,
	summaryRow,
	writeTimings,
} from '../shared/step-runner'
import {
	DEV_PORTS,
	type DevConfig,
	GRAFANA_LOGIN,
	GRAFANA_URL,
	QUIZ_URL,
	UNLEASH_ENVIRONMENT,
} from './config'
import { startServers } from './servers'
import { buildSteps, type DevStep, type RunState } from './steps'

const FAILURE_TAIL_LINES = 40

// preflight → setup steps (live list) → URLs box → dev servers in the foreground.
export async function runDev(config: DevConfig): Promise<number> {
	const runner = new ProcessRunner(process.env)
	let servers: ReturnType<typeof startServers> | undefined
	// An IDE stop button signals only this process, so the servers are stopped from here.
	const interrupts = new InterruptGuard(() => {
		if (servers) servers.stop()
		else runner.stop()
	})

	const busy = await checkPorts(DEV_PORTS)
	if (busy.length > 0) {
		console.error(formatFailures(busy, 'Cannot start the dev servers'))
		return 1
	}

	const state: RunState = { apiEnv: {} }
	const steps = buildSteps(config, state)
	const states = createStates(steps)
	const timings = await readTimings(config.timingsFile)
	const logPath = (index: number) =>
		stepLogPath(config.logDir, index, steps[index].name)
	const startedAt = Date.now()
	const tui = createTui({
		title: [
			'my-time dev',
			`flags from ${config.unleash ? 'Unleash' : 'memory'}`,
			config.grafana ? 'Grafana' : undefined,
		]
			.filter(Boolean)
			.join(' · '),
		states,
		timings,
		startedAt,
	})

	let outcome: PipelineOutcome | undefined
	try {
		await resetLogDir(config.logDir)
		tui.start()
		outcome = await runPipeline({
			steps,
			states,
			timings,
			runStep: createStepRunner(
				runner,
				config.root,
				logPath,
				() => interrupts.interrupted,
			),
			isInterrupted: () => interrupts.interrupted,
		})
	} catch (error) {
		console.error(error instanceof Error ? error.message : error)
	} finally {
		tui.stop()
		await writeTimings(config.timingsFile, timings)
	}

	if (interrupts.signal) {
		reportInterrupt(interrupts.signal)
		return interrupts.exitCode(1)
	}
	if (outcome?.status !== 'passed') {
		if (outcome?.status === 'failed') {
			const file = logPath(outcome.index)
			const tail = await readLogTail(file, FAILURE_TAIL_LINES)
			console.error(paint.red(`\n✗ ${steps[outcome.index].name} failed`))
			console.error(paint.dim(`── last ${tail.length} lines of ${file} ──`))
			console.error(tail.join('\n'))
		}
		return 1
	}

	printUrls(config, state, Date.now() - startedAt)

	servers = startServers(
		config.root,
		// The API reads UNLEASH_URL / UNLEASH_API_TOKEN from apps/api/.env itself.
		config.unleash
			? { ...process.env, FEATURE_FLAG_PROVIDER: 'unleash' }
			: process.env,
	)
	const code = await servers.exited
	return interrupts.signal ? interrupts.exitCode(code) : code
}

function createStepRunner(
	runner: ProcessRunner,
	root: string,
	logPath: (index: number) => string,
	isInterrupted: () => boolean,
) {
	return async (step: DevStep, state: StepState, index: number) => {
		const file = Bun.file(logPath(index)).writer()
		const write = (text: string) => {
			file.write(text)
			state.lastLine = lastLine(text) ?? state.lastLine
		}
		try {
			await step.run({
				log: (line) => write(`${line}\n`),
				async run(command) {
					write(`$ ${command.join(' ')}\n`)
					const decoders = {
						stdout: new TextDecoder(),
						stderr: new TextDecoder(),
					}
					const code = await runner.run(command, root, (chunk, stream) =>
						write(decoders[stream].decode(chunk, { stream: true })),
					)
					if (code !== 0) throw new Error(`${command.join(' ')} exited ${code}`)
				},
				async poll(what, check, timeoutMs = 120_000) {
					const deadline = Date.now() + timeoutMs
					while (!(await check().catch(() => false))) {
						if (isInterrupted()) throw new Error('Interrupted')
						if (Date.now() > deadline)
							throw new Error(`${what} not ready after ${timeoutMs / 1000}s`)
						await Bun.sleep(1000)
					}
					write(`${what} is ready\n`)
				},
			})
			return 0
		} catch (error) {
			write(`✗ ${error instanceof Error ? error.message : error}\n`)
			return 1
		} finally {
			await file.end()
		}
	}
}

function printUrls(config: DevConfig, state: RunState, elapsedMs: number) {
	const env = state.apiEnv
	const row = (name: string, value: string) => summaryRow(name, value, 10)
	const lines = [
		paint.bold(paint.green('✓ Ready · starting the dev servers')),
		'',
		row('Web', link(env.FRONTEND_WEB_URL || 'http://localhost:5173')),
		row('API', link(env.API_URL || 'http://localhost:3000')),
		row('Quiz', link(QUIZ_URL)),
		'',
		...(config.unleash ? unleashRows(state, row) : memoryRows(env, row)),
		...(config.grafana
			? [
					'',
					row('Grafana', `${link(GRAFANA_URL)}  ${paint.dim(GRAFANA_LOGIN)}`),
					row(
						'',
						paint.dim('keeps running; stop with bun run observability:down'),
					),
				]
			: []),
		row('Setup', formatDuration(elapsedMs)),
	]
	const box = drawBox(lines, {
		maxWidth: Math.min((process.stdout.columns ?? 80) - 1, 100),
		border: paint.green,
	})
	console.info(`\n${box.join('\n')}\n`)
}

type Row = (name: string, value: string) => string

function unleashRows({ unleash, flags }: RunState, row: Row) {
	if (!unleash) return []
	const created = flags?.created.length
		? `, created ${flags.created.join(', ')}`
		: ''
	return [
		row(
			'Unleash',
			`${link(unleash.url)}  ${paint.dim(`${unleash.username} / ${unleash.password}`)}`,
		),
		row('Flags', `${flags?.total ?? 0} in Unleash${created}`),
		row(
			'Turn on',
			paint.dim(
				`open a flag → "${UNLEASH_ENVIRONMENT}" switch; the API sees it in ~5s`,
			),
		),
	]
}

function memoryRows(env: Record<string, string>, row: Row) {
	const enabled = env.FEATURE_FLAGS_ENABLED?.trim()
	return [
		row('Flags', enabled ? `memory · on: ${enabled}` : 'memory · all off'),
		row(
			'Turn on',
			paint.dim(
				'FEATURE_FLAGS_ENABLED in apps/api/.env, or bun run dev:unleash',
			),
		),
	]
}
