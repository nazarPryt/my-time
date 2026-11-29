import { PERMESSO_ERRORS } from '@my-time/contracts'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { permessoKeys } from '../api/keys'
import { permessoMutations } from '../api/mutations'
import { ERRORS } from './error-messages'
import { watchTelegramLink } from './telegram-link-stream'
import { useDisconnectTelegram } from './use-permesso-mutations'

const TELEGRAM_LINK_ABORT_MS = 70_000

/** A dropped stream, or 70 s without an answer, counts as a timeout. */
async function waitForTelegramLink() {
	try {
		return await watchTelegramLink(AbortSignal.timeout(TELEGRAM_LINK_ABORT_MS))
	} catch {
		return 'timeout' as const
	}
}

/** Connect opens the bot in Telegram and waits until the user taps Start there. */
export function useTelegramConnection() {
	const queryClient = useQueryClient()
	const createLink = useMutation(permessoMutations.createTelegramLink)
	const waitForLink = useMutation({
		mutationFn: waitForTelegramLink,
		onSuccess: (outcome) =>
			outcome === 'connected'
				? queryClient.invalidateQueries({ queryKey: permessoKeys.status })
				: undefined,
	})
	const disconnect = useDisconnectTelegram()

	const connecting = createLink.isPending || waitForLink.isPending

	function error(): string | null {
		const linkError = createLink.error
		if (linkError) {
			if (linkError.status === 409) return linkError.value.message
			// A dropped connection is a 503 too; only the server's own answer has this code.
			if (
				linkError.status === 503 &&
				linkError.value.code === PERMESSO_ERRORS.TELEGRAM_NOT_CONFIGURED.code
			)
				return linkError.value.message
			return ERRORS.telegramLink
		}
		if (disconnect.isError) return ERRORS.telegramDisconnect
		return null
	}

	return {
		connecting,
		disconnecting: disconnect.isPending,
		error: error(),
		connect: () => {
			if (connecting) return
			if (disconnect.isError) disconnect.reset()
			createLink.mutate(undefined, {
				onSuccess: ({ deepLink }) => {
					window.open(deepLink, '_blank', 'noopener,noreferrer')
					waitForLink.mutate()
				},
			})
		},
		disconnect: () => {
			if (createLink.isError) createLink.reset()
			disconnect.mutate()
		},
	}
}
