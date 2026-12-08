import type { Page } from '@playwright/test'

/**
 * Does to the page what Google Translate does: every visible text node is
 * replaced by `<font><font>translated</font></font>`, and the original node
 * is detached. React still points at the detached nodes afterwards.
 */
export function translatePage(page: Page) {
	return page.evaluate(() => {
		const walker = document.createTreeWalker(
			document.body,
			NodeFilter.SHOW_TEXT,
		)
		const texts: Text[] = []
		for (let node = walker.nextNode(); node; node = walker.nextNode()) {
			const text = node as Text
			const tag = text.parentElement?.tagName
			if (tag === 'SCRIPT' || tag === 'STYLE') continue
			if (text.data.trim()) texts.push(text)
		}
		for (const text of texts) {
			const outer = document.createElement('font')
			const inner = document.createElement('font')
			inner.textContent = `[uk] ${text.data}`
			outer.append(inner)
			text.replaceWith(outer)
		}
		return texts.length
	})
}
