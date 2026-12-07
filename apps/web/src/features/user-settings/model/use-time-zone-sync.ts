import { sameTimeZone } from '@my-time/client-features/time-zone'
import { useEffect, useRef, useState } from 'react'
import {
	readDismissedSuggestion,
	rememberDismissedSuggestion,
	suggestionKey,
} from '../lib/dismissed-time-zone'
import { useAccountTimeZoneSetting } from './use-account-time-zone-setting'

/** Suggests switching a manual account to the timezone this device is in. */
export type TimeZoneSuggestion = { device: string; account: string }

/**
 * Runs on every dashboard load. In auto mode it moves the account to this
 * device's timezone without asking; in manual mode a different device
 * timezone becomes a suggestion until the user switches or dismisses it.
 */
export function useTimeZoneSync() {
	const { account, device, save } = useAccountTimeZoneSetting()

	const [dismissed, setDismissed] = useState(readDismissedSuggestion)

	// Once per device timezone: a failed save is retried on the next load.
	const syncedTo = useRef<string | null>(null)

	const differs = account !== null && !sameTimeZone(account.timeZone, device)
	const key = account ? suggestionKey(device, account.timeZone) : null
	const suggestion: TimeZoneSuggestion | null =
		differs && account.timeZoneMode === 'manual' && dismissed !== key
			? { device, account: account.timeZone }
			: null

	function switchToDevice() {
		save({ timeZone: device, timeZoneMode: 'manual' })
	}

	function dismiss() {
		if (!key) return
		rememberDismissedSuggestion(key)
		setDismissed(key)
	}

	useEffect(() => {
		if (!differs || account?.timeZoneMode !== 'auto') return
		if (syncedTo.current === device) return
		syncedTo.current = device
		save({ timeZone: device, timeZoneMode: 'auto' })
	}, [account?.timeZoneMode, device, differs, save])

	return { suggestion, switchToDevice, dismiss }
}
