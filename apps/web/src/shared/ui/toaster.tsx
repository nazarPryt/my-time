import type { CSSProperties } from 'react'
import { Toaster as Sonner, toast } from 'sonner'

const THEME = {
	'--normal-bg': 'var(--popover)',
	'--normal-text': 'var(--popover-foreground)',
	'--normal-border': 'var(--border)',
} as CSSProperties

/** Short messages such as "Deleted · Undo". Mounted once, in main.tsx. */
export function Toaster() {
	return <Sonner theme="dark" position="bottom-center" style={THEME} />
}

export { toast }
