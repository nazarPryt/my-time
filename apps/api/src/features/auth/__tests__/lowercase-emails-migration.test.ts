import { afterEach, beforeAll, describe, expect, it } from 'bun:test'
import { db } from '@db'
import { users } from '@db/schema'
import { sql } from 'drizzle-orm'
import { cleanDatabase, runMigrations } from '@/test/setup'

const MIGRATION = await Bun.file(
	`${import.meta.dir}/../../../db/migrations/0019_lowercase-user-emails.sql`,
).text()

async function insertUser(email: string) {
	await db.insert(users).values({ email, name: 'User', passwordHash: 'hash' })
}

async function storedEmails() {
	const rows = await db.select({ email: users.email }).from(users)
	return rows.map((row) => row.email).sort()
}

beforeAll(async () => {
	await runMigrations()
	await cleanDatabase()
})

afterEach(async () => {
	await cleanDatabase()
})

describe('migration 0019: lowercase user emails', () => {
	it('lowercases and trims mixed-case emails', async () => {
		await insertUser('Maria@Example.COM')
		await insertUser(' Luca@example.com ')
		await insertUser('anna@example.com')

		await db.execute(sql.raw(MIGRATION))

		expect(await storedEmails()).toEqual([
			'anna@example.com',
			'luca@example.com',
			'maria@example.com',
		])
	})

	it('leaves an email alone when its lowercase form belongs to another account', async () => {
		await insertUser('Dup@example.com')
		await insertUser('dup@example.com')

		await db.execute(sql.raw(MIGRATION))

		expect(await storedEmails()).toEqual(['Dup@example.com', 'dup@example.com'])
	})
})
