/** Both failures send the user back to desktop Settings for a new request. */
export const ERRORS = {
	load: 'This connection request expired. Start again from desktop Settings.',
	approve: 'Unable to connect. Start again from desktop Settings.',
} as const
