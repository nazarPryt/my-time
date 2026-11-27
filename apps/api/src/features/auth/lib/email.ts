import { EMAIL_HASH_LENGTH } from '../constants'
import { sha256Hex } from './hash'

/** Emails are stored and looked up in this form, so `Maria@x.com` and `maria@x.com` are one account. */
export function normalizeEmail(email: string): string {
	return email.trim().toLowerCase()
}

/** Correlates repeated failures for one account without logging the email. */
export function hashEmail(email: string): string {
	return sha256Hex(normalizeEmail(email)).slice(0, EMAIL_HASH_LENGTH)
}
