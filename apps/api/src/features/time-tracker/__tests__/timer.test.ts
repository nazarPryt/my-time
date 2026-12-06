import { afterEach, beforeAll, expect, test } from 'bun:test'
import { DEFAULT_TIME_ZONE, TimerStateSchema } from '@my-time/contracts'
import { dayFor } from '@shared/time-zone'
import { addDays, addMinutes, startOfDay, subDays, subMinutes } from 'date-fns'
import { app } from '@/app'
import { cleanDatabase, runMigrations } from '@/test/setup'
import { timeSessionsRepository } from '../repository'
import { timeTrackerService } from '../service'
import { registerAndGetToken, seedSession, VALID_USER } from './fixtures'

beforeAll(async () => {
	await runMigrations()
	await cleanDatabase()
})
afterEach(cleanDatabase)

test('aggregate includes completed and active work, excluding discarded and previous-day work', async () => {
	const { userId } = await registerAndGetToken(VALID_USER)
	const start = startOfDay(new Date())
	const now = addMinutes(start, 30)
	await seedSession({
		userId,
		startedAt: subMinutes(start, 10),
		endedAt: addMinutes(start, 5),
	})
	await seedSession({
		userId,
		startedAt: addMinutes(start, 10),
		endedAt: addMinutes(start, 15),
	})
	await seedSession({
		userId,
		startedAt: addMinutes(start, 16),
		abandonedAt: addMinutes(start, 18),
	})
	await seedSession({
		userId,
		startedAt: subDays(start, 2),
		endedAt: subDays(start, 1),
	})
	const active = await seedSession({ userId, startedAt: addMinutes(start, 20) })
	const result = await timeSessionsRepository.getTimer(userId, start, now)
	expect(result.milliseconds).toBe(20 * 60 * 1000)
	expect(result.active?.id).toBe(active.id)
})

test('today and weekly queries retain the correct portions of sessions spanning days', async () => {
	const { userId } = await registerAndGetToken(VALID_USER)
	const start = startOfDay(new Date())
	const crossing = await seedSession({
		userId,
		startedAt: subMinutes(start, 10),
		endedAt: addMinutes(start, 5),
	})
	const sessions = await timeSessionsRepository.getTodaySessions(
		userId,
		start,
		addDays(start, 1),
	)
	expect(sessions.map((session) => session.id)).toContain(crossing.id)
	const previous = await timeSessionsRepository.getTimer(
		userId,
		subDays(start, 1),
		start,
	)
	const today = await timeSessionsRepository.getTimer(
		userId,
		start,
		addMinutes(start, 5),
	)
	expect(previous.milliseconds).toBe(600_000)
	expect(today.milliseconds).toBe(300_000)
})

test('timer route authenticates and returns backend totals with account day boundaries', async () => {
	const { token, userId } = await registerAndGetToken(VALID_USER)
	const active = await seedSession({
		userId,
		startedAt: subMinutes(new Date(), 5),
	})
	const response = await app.handle(
		new Request('http://localhost/api/v1/time-tracker/timer', {
			headers: { authorization: `Bearer ${token}` },
		}),
	)
	expect(response.status).toBe(200)
	const state = TimerStateSchema.parse(await response.json())
	expect(state.activeSession?.id).toBe(active.id)
	expect(state.timer.sessionWorkSeconds).toBeGreaterThanOrEqual(300)
	// A new account uses the default timezone, whatever the server's is.
	const day = dayFor(DEFAULT_TIME_ZONE, state.timer.asOf)
	expect(state.timer.timeZone).toBe(DEFAULT_TIME_ZONE)
	expect(state.timer.dayStartedAt).toEqual(day.start)
	expect(state.timer.nextDayAt).toEqual(day.end)
	const unauthorized = await app.handle(
		new Request('http://localhost/api/v1/time-tracker/timer'),
	)
	expect(unauthorized.status).toBe(401)
})

test('the timer follows a change of the account timezone', async () => {
	const { token } = await registerAndGetToken(VALID_USER)
	const headers = {
		authorization: `Bearer ${token}`,
		'content-type': 'application/json',
	}
	const saved = await app.handle(
		new Request('http://localhost/api/v1/settings/time-zone', {
			method: 'PUT',
			headers,
			body: JSON.stringify({
				timeZone: 'Pacific/Kiritimati',
				timeZoneMode: 'manual',
			}),
		}),
	)
	expect(saved.status).toBe(200)

	const response = await app.handle(
		new Request('http://localhost/api/v1/time-tracker/timer', { headers }),
	)
	const { timer } = TimerStateSchema.parse(await response.json())
	const day = dayFor('Pacific/Kiritimati', timer.asOf)
	expect(timer.timeZone).toBe('Pacific/Kiritimati')
	expect(timer.dayStartedAt).toEqual(day.start)
	expect(timer.nextDayAt).toEqual(day.end)
})

test('a completed total survives Stop and another session adds to it', async () => {
	const { userId } = await registerAndGetToken(VALID_USER)
	const now = new Date()
	await seedSession({
		userId,
		startedAt: subMinutes(now, 10),
		endedAt: subMinutes(now, 5),
	})
	const stopped = await timeTrackerService.getTimer(userId)
	expect(stopped.timer.running).toBe(false)
	const active = await timeTrackerService.startSession(userId, 'work')
	const running = await timeTrackerService.getTimer(userId)
	expect(running.activeSession?.id).toBe(active.id)
	expect(running.timer.dailyWorkSeconds).toBeGreaterThanOrEqual(
		stopped.timer.dailyWorkSeconds,
	)
})
