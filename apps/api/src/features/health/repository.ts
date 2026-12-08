import { db } from '@db'
import { sql } from 'drizzle-orm'

export const healthRepository = {
	pingDatabase: async (): Promise<void> => {
		await db.execute(sql`select 1`)
	},
}
