// Controllers translate HTTP <-> service calls. Keep them thin.
const authService = require('./auth.service')

async function signup(req, res) {
  const user = await authService.signup(req.body)
  res.status(201).json({ user })
}

async function login(req, res) {
  const result = await authService.login(req.body)
  res.json(result)
}

module.exports = { signup, login }
