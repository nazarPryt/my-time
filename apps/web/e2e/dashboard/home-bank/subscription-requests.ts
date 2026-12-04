import type { Page } from '@playwright/test'

/** Answers `method` requests to `pattern` with `body` and keeps each request's JSON body. */
export async function recordRequests(
	page: Page,
	pattern: string,
	method: string,
	body: unknown,
	status = 200,
) {
	const bodies: unknown[] = []
	await page.route(pattern, (route) => {
		const request = route.request()
		if (request.method() !== method) return route.fallback()
		bodies.push(request.postDataJSON())
		if (body === undefined) return route.fulfill({ status })
		return route.fulfill({
			status,
			contentType: 'application/json',
			body: JSON.stringify(body),
		})
	})
	return bodies
}
