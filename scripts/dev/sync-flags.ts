// Creates every flag from FEATURE_FLAGS that is missing in the local Unleash,
// with a 100% rollout strategy in `development`, switched off. Existing flags
// are left untouched, so toggles made in the UI survive.
import { FEATURE_FLAGS } from '../../packages/contracts/src/features/feature-flags'
import { UNLEASH_ENVIRONMENT, UNLEASH_PROJECT, type UnleashEnv } from './config'

export async function syncFlags(
	{ url, username, password }: UnleashEnv,
	log: (line: string) => void,
) {
	const login = await fetch(`${url}/auth/simple/login`, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({ username, password }),
	})
	if (!login.ok)
		throw new Error(
			`Unleash login as "${username}" failed (${login.status}); check UNLEASH_ADMIN_USER / UNLEASH_ADMIN_PASSWORD in apps/api/.env`,
		)
	const cookie = login.headers
		.getSetCookie()
		.map((c) => c.split(';')[0])
		.join('; ')

	const admin = (path: string, body?: unknown) =>
		fetch(`${url}/api/admin/projects/${UNLEASH_PROJECT}${path}`, {
			method: body === undefined ? 'GET' : 'POST',
			headers: { 'Content-Type': 'application/json', Cookie: cookie },
			body: body === undefined ? undefined : JSON.stringify(body),
		})
	const expectOk = async (response: Response, what: string) => {
		if (!response.ok)
			throw new Error(
				`${what} failed (${response.status}) ${await response.text()}`,
			)
	}

	const created: string[] = []
	for (const flag of FEATURE_FLAGS) {
		if ((await admin(`/features/${flag}`)).ok) {
			log(`${flag}: exists`)
			continue
		}
		await expectOk(
			await admin('/features', { name: flag, type: 'release' }),
			`creating ${flag}`,
		)
		await expectOk(
			await admin(
				`/features/${flag}/environments/${UNLEASH_ENVIRONMENT}/strategies`,
				{
					name: 'flexibleRollout',
					constraints: [],
					parameters: { rollout: '100', stickiness: 'default', groupId: flag },
				},
			),
			`adding the ${flag} strategy`,
		)
		log(`${flag}: created (off)`)
		created.push(flag)
	}
	return { total: FEATURE_FLAGS.length, created }
}
