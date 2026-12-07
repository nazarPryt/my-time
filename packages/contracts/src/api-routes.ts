export const API_PREFIX = '/api/v1'

export const AUTH_ROUTES = {
	prefix: '/auth',
	register: '/register',
	login: '/login',
	refresh: '/refresh',
	logout: '/logout',
	me: '/me',
	extensionToken: '/extension-token',
	exchangeExtensionToken: '/exchange-extension-token',
	loginExtension: '/login-extension',
	refreshExtension: '/refresh-extension',
	desktopPairingStart: '/desktop-pairing/start',
	desktopPairingInfo: '/desktop-pairing/info',
	desktopPairingApprove: '/desktop-pairing/approve',
	desktopPairingPoll: '/desktop-pairing/poll',
} as const

export const WORKOUT_ROUTES = {
	prefix: '/workout',
	today: '/today',
	sets: '/sets',
	setById: '/sets/:id',
	goal: '/goal',
	progress: '/progress',
} as const

export const TIME_TRACKER_ROUTES = {
	prefix: '/time-tracker',
	events: '/events',
	active: '/active',
	timer: '/timer',
	today: '/today',
	weekly: '/weekly',
	start: '/start',
	syncOffline: '/offline/sync',
	endById: '/:id/end',
	deleteById: '/:id',
} as const

export const HEALTH_ROUTES = {
	prefix: '/health',
	root: '/',
} as const

export const FEATURE_FLAGS_ROUTES = {
	prefix: '/feature-flags',
	root: '/',
} as const

export const HOME_BANK_ROUTES = {
	prefix: '/home-bank',
	accounts: '/accounts',
	accountById: '/accounts/:id',
	categories: '/categories',
	transactions: '/transactions',
	transactionById: '/transactions/:id',
	summary: '/summary',
	subscriptions: '/subscriptions',
	subscriptionById: '/subscriptions/:id',
	subscriptionCancel: '/subscriptions/:id/cancel',
	telegram: '/telegram',
	telegramLink: '/telegram/link',
	telegramWebhook: '/telegram/webhook',
} as const

export const SITE_BLOCKING_ROUTES = {
	prefix: '/site-blocking',
	root: '/',
	deleteById: '/:id',
} as const

export const PERMESSO_ROUTES = {
	prefix: '/permesso',
	root: '/',
	check: '/check',
	history: '/history',
	schedule: '/schedule',
	telegramLink: '/telegram/link',
	telegramLinkEvents: '/telegram/link/events',
	telegramDisconnect: '/telegram/disconnect',
	telegramWebhook: '/telegram/webhook',
	reset: '/reset',
} as const

export const RELEASES_ROUTES = {
	prefix: '/releases',
	seen: '/seen',
} as const

export const USER_SETTINGS_ROUTES = {
	prefix: '/settings',
	root: '/',
	timeZone: '/time-zone',
} as const

export const CLIENT_ERRORS_ROUTES = {
	prefix: '/client-errors',
	root: '/',
} as const
