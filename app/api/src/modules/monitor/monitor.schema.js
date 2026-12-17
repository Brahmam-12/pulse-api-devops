const { z } = require('zod')

const idParam = z.object({ id: z.coerce.number().int().positive() })

const createMonitorSchema = z.object({
  name: z.string().trim().min(1).max(100),
  url: z.string().url().refine((u) => /^https?:\/\//.test(u), 'Only http and https URLs are allowed'),
  interval_seconds: z.coerce.number().int().min(30).max(3600).default(60),
  is_active: z.boolean().default(true),
})

const listQuery = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
})

module.exports = { idParam, createMonitorSchema, listQuery }
