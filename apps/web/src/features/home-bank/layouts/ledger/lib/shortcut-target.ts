/** The parts of a DOM element the check reads; a plain object works in tests. */
interface Target {
	tagName?: string
	isContentEditable?: boolean
	closest?: (selector: string) => unknown
}

const TYPING_TAGS = new Set(['INPUT', 'TEXTAREA', 'SELECT'])
// A key pressed inside one of these belongs to it, not to the page.
const OVERLAYS = '[role="dialog"], [role="alertdialog"], [role="menu"]'

/** False while the user types in a field or works in a dialog or menu. */
export function isShortcutTarget(target: unknown): boolean {
	if (!target || typeof target !== 'object') return true
	const element = target as Target
	if (element.isContentEditable) return false
	if (TYPING_TAGS.has(element.tagName ?? '')) return false
	return !element.closest?.(OVERLAYS)
}
