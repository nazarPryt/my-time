import { EXTENSION_VERSION } from '@my-time/contracts'
import { useMutation } from '@tanstack/react-query'
import { useEffect } from 'react'
import { useShallow } from 'zustand/react/shallow'
import { siteBlockingMutations } from '../api/mutations'
import {
	EXTENSION_MESSAGE,
	type ExtensionStatusReply,
} from '../lib/extension-protocol'
import { isUpdateAvailable } from '../lib/extension-status'
import { isOwnMessage } from '../lib/request-reply'
import { useExtensionStore } from './extension-store'

// Window listeners live for the whole app session, so they're attached once
// no matter how many components use the hooks below.
let watching = false

function startWatching() {
	if (watching) return
	watching = true
	const { check, applyReply } = useExtensionStore.getState()
	void check()

	// Extension announces itself when it loads into an already-open page
	window.addEventListener('message', (event) => {
		if (
			isOwnMessage<ExtensionStatusReply>(window, event, EXTENSION_MESSAGE.ready)
		) {
			applyReply(event.data)
		}
	})

	// Re-check when the user returns to the tab — e.g. after signing out in
	// the extension popup, or after installing in another tab.
	document.addEventListener('visibilitychange', () => {
		if (document.visibilityState === 'visible') void check()
	})
}

/** Connect asks the API for a token, then hands it to the extension. */
function useConnect() {
	const createToken = useMutation(siteBlockingMutations.createExtensionToken)
	const link = useMutation({
		mutationFn: (token: string) => useExtensionStore.getState().link(token),
	})

	const connecting = createToken.isPending || link.isPending

	return {
		connecting,
		connectFailed: createToken.isError || link.isError,
		connect: () => {
			if (connecting) return
			if (link.isError) link.reset()
			createToken.mutate(undefined, {
				onSuccess: ({ token }) => link.mutate(token),
			})
		},
	}
}

/** Everything the Site Blocking page needs to show and drive the extension. */
export function useExtensionConnection() {
	const connection = useConnect()

	const state = useExtensionStore(
		useShallow((s) => ({
			status: s.status,
			installedVersion: s.installedVersion,
		})),
	)

	useEffect(startWatching, [])

	return {
		...state,
		...connection,
		updateAvailable: isUpdateAvailable(state, EXTENSION_VERSION),
		latestVersion: EXTENSION_VERSION,
	}
}

/** Narrow subscription for the sidebar dot — re-renders only when it flips. */
export function useExtensionUpdateAvailable() {
	useEffect(startWatching, [])

	return useExtensionStore((s) => isUpdateAvailable(s, EXTENSION_VERSION))
}
