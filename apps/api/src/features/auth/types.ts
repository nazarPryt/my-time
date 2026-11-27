import type { users } from '@db/schema'
import type { MeResponse, TokenPair } from '@my-time/contracts'

export type UserRecord = typeof users.$inferSelect

export type SignedTokenPair = TokenPair & { refreshExpiresAt: Date }

/** Register fails only on a taken email, login only on bad credentials. */
export type AuthResult =
	| { ok: true; user: MeResponse; tokens: TokenPair }
	| { ok: false }

export type RefreshResult = { ok: true; tokens: TokenPair } | { ok: false }
