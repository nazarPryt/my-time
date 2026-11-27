import { create } from 'zustand'
import { CONNECT_TIMEOUT_MS, PING_TIMEOUT_MS } from '../config/extension'
import {
	EXTENSION_MESSAGE,
	type ExtensionConnectReply,
	type ExtensionStatusReply,
} from '../lib/extension-protocol'
import {
	type ExtensionSnapshot,
	snapshotFromReply,
} from '../lib/extension-status'
import { postAndAwaitReply } from '../lib/request-reply'

interface ExtensionState extends ExtensionSnapshot {
	check: () => Promise<void>
	/** Hands the token to the extension; throws when it refuses or never answers. */
	link: (token: string) => Promise<void>
	/** Applies an unprompted status message (MY_TIME_READY). */
	applyReply: (reply: ExtensionStatusReply) => void
}

// A store (not per-component state) so the sidebar's update dot and the Site
// Blocking page share one ping and always agree.
export const useExtensionStore = create<ExtensionState>((set) => ({
	status: 'checking',
	installedVersion: null,

	check: async () => {
		const reply = await postAndAwaitReply<ExtensionStatusReply>(
			window,
			{ type: EXTENSION_MESSAGE.ping },
			EXTENSION_MESSAGE.pingResult,
			PING_TIMEOUT_MS,
		)
		set(snapshotFromReply(reply))
	},

	link: async (token) => {
		const reply = await postAndAwaitReply<ExtensionConnectReply>(
			window,
			{ type: EXTENSION_MESSAGE.connect, token },
			EXTENSION_MESSAGE.connectResult,
			CONNECT_TIMEOUT_MS,
		)
		if (reply?.success !== true)
			throw new Error('The extension did not accept the token')
		set({ status: 'linked' })
	},

	applyReply: (reply) => set(snapshotFromReply(reply)),
}))
