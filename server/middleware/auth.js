import jwt from 'jsonwebtoken'
import User from '../models/User.js'
import { fail } from './errors.js'

export default async function requireUser(req, res, next) {
  const token = req.get('Authorization')?.match(/^Bearer (\S+)$/i)?.[1]
  let payload
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] })
  } catch {
    fail(401, 'Please sign in again.')
  }
  req.user = await User.findById(payload.sub)
  if (!req.user) fail(401, 'Account not found.')
  next()
}
