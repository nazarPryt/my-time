import { defineConfig, devices } from '@playwright/test'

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
		baseURL: 'http://localhost:5173',
		trace: 'on-first-retry',
	},
	projects: [
		{
			name: 'chromium',
			use: { ...devices['Desktop Chrome'] },
		},
	],
	webServer: [
		{
			// Micro frontend remotes; the host proxies /remotes/* to them. A built
			// remote, not its dev server: parallel workers each pulling hundreds of
			// unbundled modules through the proxy kept the remote loading past 5s.
			command:
				'bun --filter english-quiz build && bun --filter english-quiz preview',
			url: 'http://localhost:5174/remotes/english-quiz/mf-manifest.json',
			reuseExistingServer: !process.env.CI,
		},
		{
			command: 'bun run dev',
			url: 'http://localhost:5173',
			reuseExistingServer: !process.env.CI,
		},
	],
})
