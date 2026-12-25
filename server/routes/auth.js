import { Router } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import User from '../models/User.js'
import requireUser from '../middleware/auth.js'
import { fail } from '../middleware/errors.js'

const router = Router()

function credentials(body) {
  const { email, password } = body || {}
  if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    fail(400, 'Enter a valid email address.')
  }
  if (typeof password !== 'string' || password.length < 8 || Buffer.byteLength(password) > 72) {
    fail(400, 'Use at least 8 characters and at most 72 bytes for your password.')
  }
  return { email: email.trim().toLowerCase(), password }
}

function session(user) {
  const token = jwt.sign({}, process.env.JWT_SECRET, { subject: user.id, expiresIn: '7d' })
  return { token, user: { _id: user.id, name: user.name, email: user.email } }
}

router.post('/register', async (req, res) => {
  const { email, password } = credentials(req.body)
  const { name } = req.body
  if (typeof name !== 'string' || !name.trim()) fail(400, 'Enter your name.')
  const user = await User.create({ name, email, password: await bcrypt.hash(password, 12) })
  res.status(201).json(session(user))
})

router.post('/login', async (req, res) => {
  const { email, password } = credentials(req.body)
  const user = await User.findOne({ email }).select('+password')
  if (!user || !(await bcrypt.compare(password, user.password))) fail(401, 'Incorrect email or password.')
  res.json(session(user))
})

router.get('/me', requireUser, (req, res) => res.json(req.user))
export default router
