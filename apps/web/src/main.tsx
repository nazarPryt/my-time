import { QueryClientProvider } from '@tanstack/react-query'
import { createRouter, RouterProvider } from '@tanstack/react-router'
import { StrictMode } from 'react'
import ReactDOM from 'react-dom/client'

import { installGlobalErrorReporting } from '@/shared/lib/error-reporting'
import { ErrorBoundary } from '@/shared/ui/error-boundary'
import { queryClient } from './app/lib/query-client'
import { routeTree } from './app/routeTree.gen'
import './index.css'

installGlobalErrorReporting()

const router = createRouter({ routeTree })

declare module '@tanstack/react-router' {
	interface Register {
		router: typeof router
	}
}

const rootElement = document.getElementById('root')!
ReactDOM.createRoot(rootElement).render(
	<StrictMode>
		<ErrorBoundary>
			<QueryClientProvider client={queryClient}>
				<RouterProvider router={router} />
			</QueryClientProvider>
		</ErrorBoundary>
	</StrictMode>,
)
