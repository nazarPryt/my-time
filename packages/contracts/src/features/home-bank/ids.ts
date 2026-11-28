import { z } from 'zod'

/** `:id` in a Home Bank route; anything but a uuid fails validation, not the query. */
export const BankIdParamsSchema = z.object({ id: z.uuid() })
export type BankIdParams = z.infer<typeof BankIdParamsSchema>
