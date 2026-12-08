type GuardedMethods = Pick<Node, 'removeChild' | 'insertBefore'>

const INSTALLED = Symbol.for('my-time.translation-guard')

/**
 * Keeps React from crashing when the browser translates the page.
 *
 * Google Translate (Chrome's "Translate this page", common on Android) swaps
 * the text nodes React rendered for its own `<font>` elements. When React
 * later removes or inserts next to one of those original nodes, the DOM
 * throws `NotFoundError: Failed to execute 'removeChild' on 'Node'` and the
 * whole app unmounts. See https://github.com/facebook/react/issues/11538.
 *
 * The guard makes both methods tolerate a node that is no longer where React
 * left it: removing it is a no-op, and inserting before it inserts before the
 * element that now holds it (or appends when there is none).
 */
export function installTranslationGuard(
	proto: GuardedMethods = Node.prototype,
): void {
	const target = proto as GuardedMethods & { [INSTALLED]?: true }
	if (target[INSTALLED]) return
	target[INSTALLED] = true

	const removeChild = proto.removeChild
	proto.removeChild = function guardedRemoveChild<T extends Node>(
		this: Node,
		child: T,
	): T {
		if (child.parentNode !== this) return child
		return removeChild.call(this, child) as T
	}

	const insertBefore = proto.insertBefore
	proto.insertBefore = function guardedInsertBefore<T extends Node>(
		this: Node,
		node: T,
		reference: Node | null,
	): T {
		if (reference && reference.parentNode !== this) {
			return insertBefore.call(this, node, childHolding(this, reference)) as T
		}
		return insertBefore.call(this, node, reference) as T
	}
}

/** The direct child of `parent` that contains `node`, or null. */
function childHolding(parent: Node, node: Node): Node | null {
	let current: Node | null = node
	while (current && current.parentNode !== parent) {
		current = current.parentNode
	}
	return current
}
