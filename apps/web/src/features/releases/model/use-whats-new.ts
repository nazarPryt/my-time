import { RELEASE_NOTES } from '@my-time/contracts'
import { useQuery } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import { APP_VERSION } from '@/shared/config/app-version'
import { releasesQueries } from '../api/queries'
import { releasedNotes, unseenVersions } from '../lib/unseen-releases'
import { useMarkSeen } from './use-mark-seen'

export function useWhatsNew() {
	const { data: seen } = useQuery(releasesQueries.seen())
	const markSeen = useMarkSeen()

	const notes = useMemo(() => releasedNotes(RELEASE_NOTES, APP_VERSION), [])

	// Captured on open, so "New" badges don't vanish while the dialog is showing.
	const [highlighted, setHighlighted] = useState<Set<string>>(new Set())

	// No dot until the last-seen version loads, or if it never does.
	const unseen = seen
		? unseenVersions(RELEASE_NOTES, APP_VERSION, seen.lastSeenVersion)
		: new Set<string>()
	const hasUnseen = unseen.size > 0

	function handleOpenChange(open: boolean) {
		if (!open) return
		setHighlighted(unseen)
		if (hasUnseen) markSeen.mutate(APP_VERSION)
	}

	return { notes, highlighted, hasUnseen, handleOpenChange }
}
