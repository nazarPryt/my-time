import type { MeResponse } from '@my-time/contracts'
import type React from 'react'
import {
	createContext,
	useCallback,
	useContext,
	useEffect,
	useState,
} from 'react'
import { api } from './api-client'
import { tokenStorage } from './token-storage'

type AuthState = {
	isAuthenticated: boolean
	isLoading: boolean
	user: MeResponse | null
	login: (email: string, password: string) => Promise<void>
	logout: () => Promise<void>
}

const AuthContext = createContext<AuthState | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
	const [isLoading, setIsLoading] = useState(true)
	const [user, setUser] = useState<MeResponse | null>(null)

	const login = useCallback(async (email: string, password: string) => {
		const { data, error } = await api.auth['login-extension'].post({
			email,
			password,
		})
		if (error || !data) {
			throw new Error(
				error?.value &&
					typeof error.value === 'object' &&
					'message' in error.value
					? String(error.value.message)
					: 'Invalid email or password',
			)
		}
		await tokenStorage.save(data.accessToken)
		await tokenStorage.saveRefreshToken(data.refreshToken)
		// login-extension doesn't return user — fetch profile separately
		const { data: me } = await api.auth.me.get()
		if (me) setUser(me)
	}, [])

	const logout = useCallback(async () => {
		await tokenStorage.clear()
		setUser(null)
	}, [])

	useEffect(() => {
		async function rehydrate() {
			try {
				const token = await tokenStorage.get()
				if (!token) return
				const { data, error } = await api.auth.me.get()
				if (data) {
					setUser(data)
				} else if (error?.status === 401 || error?.status === 403) {
					await tokenStorage.clear()
				}
			} catch {
				// Network error — keep tokens so the user can retry on next launch
			} finally {
				setIsLoading(false)
			}
		}
		rehydrate()
	}, [])

	return (
		<AuthContext.Provider
			value={{ isAuthenticated: !!user, isLoading, user, login, logout }}
		>
			{children}
		</AuthContext.Provider>
	)
}

export function useAuth(): AuthState {
	const ctx = useContext(AuthContext)

	if (!ctx) throw new Error('useAuth must be used inside AuthProvider')

	return ctx
}
