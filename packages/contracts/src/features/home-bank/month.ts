import { z } from 'zod'
import { MonthSchema } from '../../shared'

export const MonthQuerySchema = z.object({ month: MonthSchema })
export type MonthQuery = z.infer<typeof MonthQuerySchema>
