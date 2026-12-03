import { describe, expect, test } from 'bun:test'
import { isShortcutTarget } from './shortcut-target'

const element = (
	tagName: string,
	{ editable = false, inOverlay = false } = {},
) => ({
	tagName,
	isContentEditable: editable,
	closest: () => (inOverlay ? {} : null),
})

describe('isShortcutTarget', () => {
	test('is true on the page itself', () => {
		expect(isShortcutTarget(element('BODY'))).toBe(true)
		expect(isShortcutTarget(element('BUTTON'))).toBe(true)
		expect(isShortcutTarget(null)).toBe(true)
	})

	test('is false while typing in a field', () => {
		expect(isShortcutTarget(element('INPUT'))).toBe(false)
		expect(isShortcutTarget(element('TEXTAREA'))).toBe(false)
		expect(isShortcutTarget(element('SELECT'))).toBe(false)
		expect(isShortcutTarget(element('DIV', { editable: true }))).toBe(false)
	})

	test('is false inside a dialog or menu', () => {
		expect(isShortcutTarget(element('BUTTON', { inOverlay: true }))).toBe(false)
	})
})
