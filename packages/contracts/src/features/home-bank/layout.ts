import { z } from 'zod'

/**
 * Every way the Home Bank page can look; the user picks one in Settings.
 * The web app shows only the layouts it has a folder for
 * (`apps/web/src/features/home-bank/layouts/<id>/`), so removing a layout
 * means deleting its folder and its id here. A saved id that is no longer
 * listed reads back as the default.
 */
export const HOME_BANK_LAYOUTS = [
	'classic',
	'ledger',
	'insights',
	'wallet',
	'calendar',
	'command',
] as const

export const HomeBankLayoutSchema = z.enum(HOME_BANK_LAYOUTS)
export type HomeBankLayout = z.infer<typeof HomeBankLayoutSchema>

export const DEFAULT_HOME_BANK_LAYOUT: HomeBankLayout = 'classic'
