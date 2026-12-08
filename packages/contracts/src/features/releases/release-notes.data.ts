// Written by `bun run release`; edit the wording by hand before committing.
// Newest release first.
import type { ReleaseNote } from './release-note'

export const RELEASE_NOTES: ReleaseNote[] = [
	{
		version: '0.7.1',
		date: '2026-12-08',
		features: [],
		fixes: [],
	},
	{
		version: '0.7.0',
		date: '2026-12-08',
		features: [
			'Home Bank: track accounts, income and expenses by category, and see them on your activity',
			'Set up repeating bills once in Home Bank; they are recorded on each due date automatically',
			'See days left, upcoming charges and the monthly cost of every subscription',
			'Add income and expenses from Telegram with the new Home Bank bot',
			'Pick how Home Bank looks: Classic, Calendar, Month Insights, Quick Ledger or Wallet',
			'Your Settings choices are now saved to your account and follow you to every device',
			'Set a different push-up goal for each month',
			'Log any number of push-ups at once and see the whole month as a calendar',
			'"Today" now follows your account\'s timezone, wherever your device is',
			'Find your timezone faster with an easier-to-read, searchable picker',
			'Player Controls now works on GNOME 50 as well as GNOME 46',
			'Clearer mobile menu button and a centered logo on phones',
		],
		fixes: [
			'Signing in and registering no longer break when the browser translates the page',
			'Workout rest timer no longer resets when you leave the page',
			'Workout rest timer now follows the sets you log and your own account',
			'Rest timer ring is centered on small screens',
			'Loading previews now match the page you open',
			'Sign-in works however you capitalize your email',
		],
	},
	{
		version: '0.6.1',
		date: '2026-11-25',
		features: [],
		fixes: [],
	},
	{
		version: '0.6.0',
		date: '2026-11-25',
		features: [
			'New my·time logo on the sign-in page and in the browser tab',
			'See the app version next to the logo, with a dot when there are new release notes',
			'Read "What\'s new" more easily, with each release clearly separated',
			'Thin scrollbars that match the light and dark themes',
			'Right-click the GNOME player controls to switch which player they control',
			'Errors in the web app and browser extension are reported so they get fixed sooner',
			'Problems and outages are now detected and alerted on automatically',
		],
		fixes: [],
	},
	{
		version: '0.5.1',
		date: '2026-11-21',
		features: [
			'Pages load faster thanks to compressed files and smarter caching',
		],
		fixes: [
			'A new version of the site now shows up right away, without a hard refresh',
		],
	},
	{
		version: '0.5.0',
		date: '2026-11-20',
		features: [
			'Practise English in the new English quiz tab on the dashboard',
			'Check your level with a multiple-choice quiz for A2, B1 and B2',
			'Translate Ukrainian sentences into English in 66 grammar topics, beginner to advanced',
			"Read each topic's grammar rule with examples, then practise it in short rounds",
			'Get credit for correct alternative translations and contractions in the sentence builder',
		],
		fixes: [],
	},
	{
		version: '0.4.0',
		date: '2026-11-19',
		features: [
			"See what's new: click the version in the sidebar, a dot shows unread updates",
			'Dashboard tabs show a preview of their layout while loading, not a blank box',
		],
		fixes: [],
	},
	{
		version: '0.3.0',
		date: '2026-10-22',
		features: [
			'Track time from the GNOME desktop extension, synced live with the web app',
			'Site-blocking browser extension with guided setup',
		],
		fixes: [],
	},
]
