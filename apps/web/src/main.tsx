import { QueryClientProvider } from '@tanstack/react-query'
import { createRouter, RouterProvider } from '@tanstack/react-router'
import { type ComponentType, StrictMode } from 'react'
import ReactDOM from 'react-dom/client'

import {
	initSentry,
	installGlobalErrorReporting,
	rootErrorHandlers,
} from '@/shared/lib/error-reporting'
import { installTranslationGuard } from '@/shared/lib/translation-guard'
import { ErrorBoundary } from '@/shared/ui/error-boundary'
import { Toaster } from '@/shared/ui/toaster'
import { queryClient } from './app/lib/query-client'
import { routeTree } from './app/routeTree.gen'
import './index.css'

installGlobalErrorReporting()
installTranslationGuard()

const router = createRouter({ routeTree })

// After the router exists: Sentry names page loads and navigations after its routes.
initSentry(router)

declare module '@tanstack/react-router' {
	interface Register {
		router: typeof router
	}
	interface StaticDataRouteOption {
		/** Shown instead of the page while a parent route is still pending. */
		pageSkeleton?: ComponentType
	}
}

const rootElement = document.getElementById('root')!
ReactDOM.createRoot(rootElement, rootErrorHandlers()).render(
	<StrictMode>
		<ErrorBoundary>
			<QueryClientProvider client={queryClient}>
				<RouterProvider router={router} />
				<Toaster />
			</QueryClientProvider>
		</ErrorBoundary>
	</StrictMode>,
)
