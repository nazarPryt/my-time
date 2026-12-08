import { deviceTimeZone } from '@my-time/client-features/time-zone'
import type { RegisterRequest } from '@my-time/contracts'
import { api } from '@/shared/lib/api'

/** A new account starts on this device's timezone, kept in auto mode. */
export async function registerUser(data: RegisterRequest) {
	return api.auth.register.post({ ...data, timeZone: deviceTimeZone() })
}
