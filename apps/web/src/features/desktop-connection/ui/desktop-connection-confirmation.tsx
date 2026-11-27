import { Button } from '@/shared/ui'
import type { DesktopRequest } from '../model/use-desktop-connection'
import { DESKTOP_CONNECTION_TEST_IDS as DC } from '../test-ids'

export function DesktopConnectionConfirmation({
	request,
	busy,
	onConnect,
}: {
	request: DesktopRequest
	busy: boolean
	onConnect(): void
}) {
	return (
		<>
			<p className="text-sm text-muted-foreground">
				Check that this code matches the code in desktop Settings. Only connect
				if you started this request on your own desktop.
			</p>
			<p className="font-mono text-2xl tracking-widest" data-testid={DC.code}>
				{request.confirmationCode}
			</p>
			<p className="break-all text-sm" data-testid={DC.account}>
				Sign in as <span className="font-medium">{request.email}</span>
			</p>
			<Button onClick={onConnect} isLoading={busy} data-testid={DC.connect}>
				Connect desktop
			</Button>
		</>
	)
}
