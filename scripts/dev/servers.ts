import { resolve } from 'node:path'
import type { Subprocess } from 'bun'
import { type Env, paint, stripAnsi } from '../shared/step-runner'

const SERVERS = [
	{ name: 'api', cwd: 'apps/api', color: paint.cyan },
	{ name: 'web', cwd: 'apps/web', color: paint.green },
	{ name: 'quiz', cwd: 'apps/english-quiz', color: paint.yellow },
]
// `bun run` reports our own SIGTERM as an error; hidden once we are stopping.
const STOPPED_LINE = /^error: script "dev" was terminated by signal/
const NAME_WIDTH = Math.max(...SERVERS.map(({ name }) => name.length))

// Each server's `dev` script with its lines prefixed (`api │ …`). Plain lines
// instead of `bun --filter`'s redrawn panel, which duplicates wrapped lines.
export function startServers(root: string, env: Env) {
	let stopping = false
	const show = (line: string) =>
		!(stopping && STOPPED_LINE.test(stripAnsi(line)))
	const children: Subprocess[] = SERVERS.map(({ name, cwd, color }) => {
		const child = Bun.spawn(['bun', 'run', 'dev'], {
			cwd: resolve(root, cwd),
			// Children write to a pipe, so ask for the colors they'd use in a terminal.
			env: { ...env, FORCE_COLOR: '1' },
			stdin: 'ignore',
			stdout: 'pipe',
			stderr: 'pipe',
		})
		const prefix = `${color(name.padEnd(NAME_WIDTH))} ${paint.dim('│')} `
		prefixLines(child.stdout, prefix, process.stdout, show)
		prefixLines(child.stderr, prefix, process.stderr, show)
		return child
	})

	const stop = () => {
		stopping = true
		for (const child of children) child.kill('SIGTERM')
	}
	// The first server to exit stops the others, so a crash isn't missed.
	const exited = Promise.race(children.map((child) => child.exited)).then(
		async (code) => {
			stop()
			await Promise.all(children.map((child) => child.exited))
			return code
		},
	)
	return { stop, exited }
}

async function prefixLines(
	stream: ReadableStream<Uint8Array>,
	prefix: string,
	out: NodeJS.WriteStream,
	show: (line: string) => boolean,
) {
	const decoder = new TextDecoder()
	let pending = ''
	for await (const chunk of stream) {
		const lines = (pending + decoder.decode(chunk, { stream: true })).split(
			/\r?\n/,
		)
		pending = lines.pop() ?? ''
		for (const line of lines) if (show(line)) out.write(`${prefix}${line}\n`)
	}
	if (pending && show(pending)) out.write(`${prefix}${pending}\n`)
}
