import { HOME_BANK_ERRORS } from '@my-time/contracts'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { homeBankKeys } from '../api/keys'
import { homeBankMutations } from '../api/mutations'
import { homeBankQueries } from '../api/queries'
import { ERRORS } from './error-messages'

const LINK_POLL_MS = 2_000
// The server's link token lives 10 minutes; nobody waits that long on this page.
const LINK_WAIT_MS = 2 * 60_000

/** Opened on the click itself: a tab opened after an await counts as a popup, and Safari blocks it. */
function openBlankTab(): Window | null {
	return window.open('about:blank', '_blank')
}

function sendTabTo(tab: Window | null, url: string) {
	if (!tab) return
	tab.opener = null
	tab.location.href = url
}

/** Connect opens the bot in Telegram, then checks the status until the user taps Start there. */
export function useHomeBankTelegram() {
	const queryClient = useQueryClient()
	const createLink = useMutation(homeBankMutations.createTelegramLink)
	const disconnect = useMutation({
		...homeBankMutations.disconnectTelegram,
		onSuccess: (next) => queryClient.setQueryData(homeBankKeys.telegram, next),
		// The server may have disconnected before the request failed.
		onError: () =>
			queryClient.invalidateQueries({ queryKey: homeBankKeys.telegram }),
	})

	/** The deep link while we wait for Start; shown as a link in case the tab was blocked. */
	const [pendingLink, setPendingLink] = useState<string | null>(null)

	const status = useQuery({
		...homeBankQueries.telegram(),
		refetchInterval: (query) =>
			pendingLink && !query.state.data?.connected ? LINK_POLL_MS : false,
	})

	const connected = status.data?.connected ?? false
	const waitingLink = connected ? null : pendingLink

	function error(): string | null {
		const linkError = createLink.error
		if (linkError) {
			// A dropped connection is a 503 too; only the server's own answer has this code.
			if (
				linkError.status === 503 &&
				linkError.value.code === HOME_BANK_ERRORS.TELEGRAM_NOT_CONFIGURED.code
			)
				return linkError.value.message
			return ERRORS.telegramLink
		}
		if (disconnect.isError) return ERRORS.telegramDisconnect
		return null
	}

	function connect() {
		if (createLink.isPending) return
		disconnect.reset()
		const tab = openBlankTab()
		createLink.mutate(undefined, {
			onSuccess: ({ deepLink }) => {
				sendTabTo(tab, deepLink)
				setPendingLink(deepLink)
			},
			onError: () => tab?.close(),
		})
	}

	function disconnectChat() {
		createLink.reset()
		setPendingLink(null)
		disconnect.mutate()
	}

	useEffect(() => {
		if (!pendingLink) return
		const timer = setTimeout(() => setPendingLink(null), LINK_WAIT_MS)
		return () => clearTimeout(timer)
	}, [pendingLink])

	return {
		status: status.data,
		connected,
		creatingLink: createLink.isPending,
		waitingLink,
		disconnecting: disconnect.isPending,
		error: error(),
		connect,
		disconnect: disconnectChat,
	}
}

export type HomeBankTelegram = ReturnType<typeof useHomeBankTelegram>
