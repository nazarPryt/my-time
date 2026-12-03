import { defineConfig, devices } from '@playwright/test'

/**
 * Another port lets a second checkout (a git worktree) run its specs while a
 * dev server already holds 5173: `E2E_WEB_PORT=5181 bun --filter web test:e2e`.
 * Without it, Playwright reuses whatever answers on 5173, which may be
 * another checkout's code.
 */
const WEB_PORT = Number(process.env.E2E_WEB_PORT ?? 5173)
const WEB_URL = `http://localhost:${WEB_PORT}`

const remotesServer = {
	// Micro frontend remotes; the host proxies /remotes/* to them. A built
	// remote, not its dev server: parallel workers each pulling hundreds of
	// unbundled modules through the proxy kept the remote loading past 5s.
	command:
		'bun --filter english-quiz build && bun --filter english-quiz preview',
	url: 'http://localhost:5174/remotes/english-quiz/mf-manifest.json',
	reuseExistingServer: !process.env.CI,
}

export default defineConfig({
	testDir: './e2e',
	testIgnore: '**/site-blocking/runtime/**',
	tsconfig: './tsconfig.e2e.json',
	fullyParallel: true,
	// The default (half the CPU cores) overloads a dev machine running Docker
	// and the dev servers, and the auth specs then time out at random.
	workers: 4,
	forbidOnly: !!process.env.CI,
	retries: process.env.CI ? 2 : 0,
	reporter: 'html',
	use: {
		baseURL: WEB_URL,
		trace: 'on-first-retry',
	},
	projects: [
		{
			name: 'chromium',
			use: { ...devices['Desktop Chrome'] },
		},
	],
	webServer: [
		// Specs that don't open English Quiz can skip building it:
		// E2E_SKIP_REMOTES=1 (handy when several checkouts run at once).
		...(process.env.E2E_SKIP_REMOTES ? [] : [remotesServer]),
		{
			command: `bun run dev --port ${WEB_PORT} --strictPort`,
			url: WEB_URL,
			reuseExistingServer: !process.env.CI,
		},
	],
})
