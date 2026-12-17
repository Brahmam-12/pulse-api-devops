const service = require('./monitor.service')

module.exports = {
  list: async (req, res) => res.json(await service.list(req.user, req.query)),
  create: async (req, res) => res.status(201).json(await service.create(req.user, req.body)),
  get: async (req, res) => res.json(await service.getWithRecentChecks(req.user, req.params.id)),
  remove: async (req, res) => { await service.remove(req.user, req.params.id); res.status(204).end() },
  stats: async (req, res) => res.json(await service.stats(req.user, req.params.id)),
}
