import { db } from '@db'
import { userSettings } from '@db/schema'
import { eq } from 'drizzle-orm'

export const userSettingsRepository = {
	/** The saved JSON, or null for an account that never changed a setting. */
	find: async (userId: string): Promise<unknown> => {
		const [row] = await db
			.select({ settings: userSettings.settings })
			.from(userSettings)
			.where(eq(userSettings.userId, userId))
		return row?.settings ?? null
	},

	/**
	 * Saves `change(saved)` and returns it. The row stays locked in between,
	 * so two changes at once (two tabs) both land instead of one overwriting
	 * the other.
	 */
	update: async <T>(userId: string, change: (saved: unknown) => T) => {
		return db.transaction(async (tx) => {
			await tx
				.insert(userSettings)
				.values({ userId, settings: {} })
				.onConflictDoNothing()
			const [row] = await tx
				.select({ settings: userSettings.settings })
				.from(userSettings)
				.where(eq(userSettings.userId, userId))
				.for('update')
			const next = change(row?.settings ?? null)
			await tx
				.update(userSettings)
				.set({ settings: next, updatedAt: new Date() })
				.where(eq(userSettings.userId, userId))
			return next
		})
	},
}
