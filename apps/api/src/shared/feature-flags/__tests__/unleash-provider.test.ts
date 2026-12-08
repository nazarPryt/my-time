import { afterEach, describe, expect, it } from 'bun:test'
import { featureFlagProviderUp } from '../../metrics'
import { UnleashFeatureFlagProvider } from '../unleash-provider'

type FakeUnleash = {
	setFeatures(features: unknown[]): void
	fail(on: boolean): void
	url: string
	stop(): void
}

// Minimal stand-in for the Unleash server's client API.
function startFakeUnleash(): FakeUnleash {
	let features: unknown[] = []
	let failing = false
	const server = Bun.serve({
		port: 0,
		fetch(request) {
			if (failing) return new Response('down', { status: 503 })
			if (new URL(request.url).pathname.endsWith('/client/features'))
				return Response.json({ version: 2, features })
			return new Response(null, { status: 202 })
		},
	})
	return {
		url: `http://localhost:${server.port}/api/`,
		setFeatures: (next) => {
			features = next
		},
		fail: (on) => {
			failing = on
		},
		stop: () => server.stop(true),
	}
}

function homeBankFor(userIds: string) {
	return {
		name: 'home-bank',
		enabled: true,
		strategies: [{ name: 'userWithId', parameters: { userIds } }],
	}
}

async function providerUp() {
	const metric = await featureFlagProviderUp.get()
	return metric.values.find((v) => v.labels.provider === 'unleash')?.value
}

let fake: FakeUnleash | undefined
let provider: UnleashFeatureFlagProvider | undefined

afterEach(async () => {
	await provider?.stop()
	fake?.stop()
})

describe('UnleashFeatureFlagProvider', () => {
	it('turns a flag on only for the user ids Unleash targets', async () => {
		fake = startFakeUnleash()
		fake.setFeatures([homeBankFor('user-1')])
		provider = new UnleashFeatureFlagProvider({
			url: fake.url,
			apiToken: 'token',
		})
		await provider.start()

		expect(provider.isEnabled('home-bank', { userId: 'user-1' })).toBe(true)
		expect(provider.isEnabled('home-bank', { userId: 'user-2' })).toBe(false)
		expect(await providerUp()).toBe(1)
	})

	it('keeps every flag off when Unleash is unreachable at startup', async () => {
		fake = startFakeUnleash()
		fake.fail(true)
		provider = new UnleashFeatureFlagProvider({
			url: fake.url,
			apiToken: 'token',
		})
		await provider.start()

		expect(provider.isEnabled('home-bank', { userId: 'user-1' })).toBe(false)
		expect(await providerUp()).toBe(0)
	})

	it('notifies listeners when flag definitions change', async () => {
		fake = startFakeUnleash()
		provider = new UnleashFeatureFlagProvider({
			url: fake.url,
			apiToken: 'token',
			refreshIntervalMs: 100,
		})
		await provider.start()
		const changed = new Promise<void>((resolve) => provider?.onChange(resolve))

		fake.setFeatures([homeBankFor('user-1')])
		await changed

		expect(provider.isEnabled('home-bank', { userId: 'user-1' })).toBe(true)
	})
})
