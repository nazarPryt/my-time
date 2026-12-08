import { readFileSync } from 'node:fs'
import path from 'node:path'
import { sentryVitePlugin } from '@sentry/bundler-plugins/vite'
import tailwindcss from '@tailwindcss/vite'
import { tanstackRouter } from '@tanstack/router-plugin/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import { parseWebEnv } from './src/shared/config/web-env.ts'

/**
 * Micro frontends are served from the host's own origin under /remotes/<name>/.
 * Locally that path is proxied to each remote's dev server; in production the
 * web nginx container proxies it to the remote's container (nginx.conf).
 * Same URL in every environment, and no CORS.
 */
const REMOTE_PROXIES = {
	'/remotes/english-quiz': { target: 'http://localhost:5174', ws: true },
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
	parseWebEnv(loadEnv(mode, import.meta.dirname, 'VITE_'))
	// The root package.json holds the product version that `bun run release` bumps.
	const { version } = JSON.parse(
		readFileSync(
			path.resolve(import.meta.dirname, '../../package.json'),
			'utf8',
		),
	) as { version: string }
	return {
		define: { __APP_VERSION__: JSON.stringify(version) },
		plugins: [
			tanstackRouter({
				target: 'react',
				autoCodeSplitting: true,
				routesDirectory: './src/app/routes',
				generatedRouteTree: './src/app/routeTree.gen.ts',
			}),
			react(),
			tailwindcss(),
			// Last, as Sentry requires. With SENTRY_AUTH_TOKEN, SENTRY_ORG and
			// SENTRY_PROJECT (the deploy image build) it makes hidden source maps,
			// uploads them and removes them from dist, so the site never serves
			// them. Without them it does nothing.
			sentryVitePlugin({
				authToken: process.env.SENTRY_AUTH_TOKEN,
				org: process.env.SENTRY_ORG,
				project: process.env.SENTRY_PROJECT,
				// Same name as SENTRY_RELEASE in src/shared/lib/error-reporting/sentry.ts.
				release: { name: `my-time-web@${version}` },
				telemetry: false,
			}),
		],
		server: { proxy: REMOTE_PROXIES },
		preview: { proxy: REMOTE_PROXIES },
		resolve: {
			alias: {
				'@': path.resolve(import.meta.dirname, './src'),
			},
		},
	}
})
