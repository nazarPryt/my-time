import { describe, expect, test } from 'bun:test'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import path from 'node:path'
import { HOME_BANK_LAYOUTS } from '@my-time/contracts'

// Each layout folder must be deletable on its own: it may use the slice's
// shared code (model/, lib/, ui/, api/, the files next to this test), but no
// other layout's files, and nothing outside layouts/ may import a layout.

const LAYOUTS = import.meta.dir
const SLICE = path.dirname(LAYOUTS)

const folders = readdirSync(LAYOUTS).filter((name) =>
	statSync(path.join(LAYOUTS, name)).isDirectory(),
)

function sourceFiles(dir: string): string[] {
	return readdirSync(dir, { recursive: true, encoding: 'utf8' })
		.filter((file) => /\.tsx?$/.test(file))
		.map((file) => path.join(dir, file))
}

const IMPORT = /(?:\bfrom|\bimport)\s*\(?\s*['"]([^'"]+)['"]/g

/** The layout folder a relative import in `file` points into, if any. */
function layoutImported(file: string, specifier: string): string | null {
	if (!specifier.startsWith('.')) return null
	const target = path.relative(
		LAYOUTS,
		path.resolve(path.dirname(file), specifier),
	)
	if (target.startsWith('..')) return null
	const [first] = target.split(path.sep)
	return first && folders.includes(first) ? first : null
}

function importedLayouts(file: string): string[] {
	const source = readFileSync(file, 'utf8')
	return [...source.matchAll(IMPORT)].flatMap(([, specifier]) => {
		const layout = specifier && layoutImported(file, specifier)
		return layout ? [layout] : []
	})
}

describe('Home Bank layout folders', () => {
	test('there is at least one', () => {
		expect(folders.length).toBeGreaterThan(0)
	})

	test.each(
		folders,
	)('%s has meta.ts, layout.tsx, skeleton.tsx and a thumbnail', (folder) => {
		const dir = path.join(LAYOUTS, folder)
		expect(HOME_BANK_LAYOUTS as readonly string[]).toContain(folder)
		expect(existsSync(path.join(dir, 'thumbnail.webp'))).toBe(true)
		expect(readFileSync(path.join(dir, 'meta.ts'), 'utf8')).toContain(
			`id: '${folder}'`,
		)
		expect(readFileSync(path.join(dir, 'layout.tsx'), 'utf8')).toMatch(
			/export function Layout\b/,
		)
		expect(readFileSync(path.join(dir, 'skeleton.tsx'), 'utf8')).toMatch(
			/export function LayoutSkeleton\b/,
		)
	})

	test.each(folders)('%s imports no other layout', (folder) => {
		const others = sourceFiles(path.join(LAYOUTS, folder)).flatMap((file) =>
			importedLayouts(file)
				.filter((layout) => layout !== folder)
				.map((layout) => `${path.relative(SLICE, file)} → ${layout}`),
		)
		expect(others).toEqual([])
	})

	test('shared code imports no layout', () => {
		const shared = sourceFiles(SLICE).filter(
			(file) => !folders.some((f) => file.startsWith(path.join(LAYOUTS, f))),
		)
		const imports = shared.flatMap((file) =>
			importedLayouts(file).map(
				(layout) => `${path.relative(SLICE, file)} → ${layout}`,
			),
		)
		expect(imports).toEqual([])
	})
})
