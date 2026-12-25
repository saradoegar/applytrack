import { Router } from 'express'
import mongoose from 'mongoose'
import Application, { statuses } from '../models/Application.js'
import requireUser from '../middleware/auth.js'
import { fail } from '../middleware/errors.js'
import samples, { dateFromToday } from '../config/samples.js'

const router = Router()
router.use(requireUser)

function fields(body) {
  const allowed = ['company', 'role', 'location', 'workType', 'status', 'priority',
    'deadline', 'appliedDate', 'jobLink', 'notes']
  if (!body || !Object.keys(body).length) fail(400, 'Provide application details.')
  for (const [key, value] of Object.entries(body)) {
    if (!allowed.includes(key) || typeof value !== 'string') fail(400, 'Invalid field: ' + key)
  }
  return body
}

router.get('/', async (req, res) => {
  const { search = '', status, sort = 'newest' } = req.query
  if (typeof search !== 'string' || search.length > 120) fail(400, 'Invalid search.')
  if (!['deadline', 'newest'].includes(sort)) fail(400, 'Invalid sort option.')
  const filter = { user: req.user.id }
  if (status) {
    if (!statuses.includes(status)) fail(400, 'Invalid status.')
    filter.status = status
  }
  if (search.trim()) {
    const pattern = new RegExp(RegExp.escape(search.trim()), 'i')
    filter.$or = [{ company: pattern }, { role: pattern }]
  }
  const items = await Application.find(filter).sort({ createdAt: -1, _id: -1 })
  if (sort === 'deadline') {
    items.sort((a, b) => (a.deadline || '9999-12-31').localeCompare(b.deadline || '9999-12-31'))
  }
  res.json(items)
})

router.post('/', async (req, res) => {
  res.status(201).json(await Application.create({ ...fields(req.body), user: req.user.id }))
})

router.post('/seed', async (req, res) => {
  res.status(201).json(await Application.insertMany(samples(req.user.id)))
})

router.get('/stats', async (req, res) => {
  const items = await Application.find({ user: req.user.id }).select('company role status deadline').lean()
  const counts = Object.fromEntries(statuses.map(status => [status, 0]))
  const deadlines = []
  const today = dateFromToday()
  for (const item of items) {
    counts[item.status]++
    if (!item.deadline || ['Offer', 'Rejected'].includes(item.status)) continue
    const daysLeft = (Date.parse(item.deadline) - Date.parse(today)) / 86400000
    deadlines.push({ ...item, daysLeft })
  }
  deadlines.sort((a, b) => a.daysLeft - b.daysLeft)
  const overdue = deadlines.filter(item => item.daysLeft < 0)
  res.json({
    total: items.length, counts, overdueCount: overdue.length,
    overdue: overdue.slice(-3), upcoming: deadlines.filter(item => item.daysLeft >= 0).slice(0, 4)
  })
})

// Look up the owner and id together before any single-record action.
router.param('id', async (req, res, next, id) => {
  if (!mongoose.isObjectIdOrHexString(id)) fail(400, 'Invalid application ID.')
  req.application = await Application.findOne({ _id: id, user: req.user.id })
  if (!req.application) fail(404, 'Application not found.')
  next()
})

router.get('/:id', (req, res) => res.json(req.application))
router.put('/:id', async (req, res) => {
  req.application.set(fields(req.body))
  res.json(await req.application.save())
})
router.delete('/:id', async (req, res) => {
  await req.application.deleteOne()
  res.sendStatus(204)
})
export default router
