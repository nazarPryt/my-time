import { z } from 'zod'

// Every flag the apps know about. Unleash flag names must match these exactly.
export const FEATURE_FLAGS = ['home-bank'] as const

export const FeatureFlagSchema = z.enum(FEATURE_FLAGS)
export type FeatureFlag = z.infer<typeof FeatureFlagSchema>

export const FeatureFlagsResponseSchema = z.object({
	enabled: z.array(FeatureFlagSchema),
})
export type FeatureFlagsResponse = z.infer<typeof FeatureFlagsResponseSchema>

// Returned while a feature is off, so its routes look like they don't exist.
export const FEATURE_FLAG_ERRORS = {
	NOT_FOUND: { code: 'NOT_FOUND', message: 'Not found' },
} as const

export const FeatureFlagErrorSchema = z.object({
	code: z.literal(FEATURE_FLAG_ERRORS.NOT_FOUND.code),
	message: z.literal(FEATURE_FLAG_ERRORS.NOT_FOUND.message),
})
