// Admin-only user management.
const router = require('express').Router()
const { z } = require('zod')
const db = require('../../db')
const authenticate = require('../../middlewares/authenticate')
const authorize = require('../../middlewares/authorize')
const validate = require('../../middlewares/validate')
const asyncHandler = require('../../lib/asyncHandler')
const { NotFound, BadRequest } = require('../../lib/errors')

router.use(authenticate, authorize('admin'))

router.get('/users', asyncHandler(async (req, res) => {
  const { rows } = await db.query('SELECT id, email, role, created_at FROM users ORDER BY id')
  res.json(rows)
}))

router.patch(
  '/users/:id/role',
  validate({
    params: z.object({ id: z.coerce.number().int().positive() }),
    body: z.object({ role: z.enum(['admin', 'editor', 'viewer']) }),
  }),
  asyncHandler(async (req, res) => {
    if (req.params.id === req.user.id) throw BadRequest('You cannot change your own role')
    const { rows } = await db.query(
      'UPDATE users SET role = $1 WHERE id = $2 RETURNING id, email, role',
      [req.body.role, req.params.id],
    )
    if (!rows[0]) throw NotFound('User not found')
    // Note: the user's existing token keeps the old role until it expires (JWT_EXPIRES_IN).
    res.json(rows[0])
  }),
)

module.exports = router
