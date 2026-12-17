const { z } = require('zod')

const credentials = z.object({
  email: z.string().email().max(254).transform((e) => e.toLowerCase()),
  password: z.string().min(8, 'Password must be at least 8 characters').max(72), // bcrypt uses max 72 bytes
})

module.exports = { signupSchema: credentials, loginSchema: credentials }
