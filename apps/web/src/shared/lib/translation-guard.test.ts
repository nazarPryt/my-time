import { describe, expect, it } from 'bun:test'
import { installTranslationGuard } from './translation-guard'

/** A tiny stand-in for the DOM: enough tree to act like `Node`. */
class FakeNode {
	parentNode: FakeNode | null = null
	childNodes: FakeNode[] = []

	constructor(readonly name: string) {}

	removeChild(child: FakeNode): FakeNode {
		const index = this.childNodes.indexOf(child)
		if (index === -1) throw new Error('NotFoundError: not a child')
		this.childNodes.splice(index, 1)
		child.parentNode = null
		return child
	}

	insertBefore(node: FakeNode, reference: FakeNode | null): FakeNode {
		if (reference === null) {
			this.childNodes.push(node)
		} else {
			const index = this.childNodes.indexOf(reference)
			if (index === -1) throw new Error('NotFoundError: not a child')
			this.childNodes.splice(index, 0, node)
		}
		node.parentNode = this
		return node
	}
}

function append(parent: FakeNode, child: FakeNode) {
	parent.insertBefore(child, null)
}

/** What Google Translate does: moves `text` into a `<font>` in its place. */
function translate(text: FakeNode) {
	const parent = text.parentNode!
	const font = new FakeNode('font')
	const index = parent.childNodes.indexOf(text)
	parent.childNodes.splice(index, 1, font)
	font.parentNode = parent
	text.parentNode = null
	append(font, new FakeNode('translated text'))
	return font
}

installTranslationGuard(FakeNode.prototype as unknown as Node)

const names = (node: FakeNode) => node.childNodes.map((child) => child.name)

describe('installTranslationGuard', () => {
	it('still removes and inserts normally', () => {
		const button = new FakeNode('button')
		const text = new FakeNode('text')
		append(button, text)
		button.insertBefore(new FakeNode('icon'), text)
		button.removeChild(text)

		expect(names(button)).toEqual(['icon'])
	})

	it('ignores removing a node the translator already replaced', () => {
		const button = new FakeNode('button')
		const text = new FakeNode('text')
		append(button, text)
		translate(text)

		expect(() => button.removeChild(text)).not.toThrow()
		expect(names(button)).toEqual(['font'])
	})

	it('inserts before the translated wrapper of the reference node', () => {
		const button = new FakeNode('button')
		const inner = new FakeNode('wrapper')
		const text = new FakeNode('text')
		append(button, inner)
		append(inner, text)
		// The reference now lives inside an element that is a child of button.
		const font = new FakeNode('font')
		inner.removeChild(text)
		append(font, text)
		button.removeChild(inner)
		append(button, font)

		button.insertBefore(new FakeNode('icon'), text)

		expect(names(button)).toEqual(['icon', 'font'])
	})

	it('appends when the reference node is gone from the tree', () => {
		const button = new FakeNode('button')
		const text = new FakeNode('text')
		append(button, text)
		translate(text)

		button.insertBefore(new FakeNode('icon'), text)

		expect(names(button)).toEqual(['font', 'icon'])
	})
})
