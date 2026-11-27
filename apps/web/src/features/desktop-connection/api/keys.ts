/** Every desktop-connection query key starts with `'desktop-connection'`. */
export const desktopConnectionKeys = {
	request: (requestId: string) =>
		['desktop-connection', 'request', requestId] as const,
}
