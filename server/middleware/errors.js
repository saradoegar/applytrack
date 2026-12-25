export function fail(status, message) {
  throw Object.assign(new Error(message), { status })
}

// Express identifies error middleware by all four arguments.
export function handleError(error, req, res, next) {
  if (res.headersSent) return next(error)
  if (error.code === 11000) return res.status(409).json({ message: 'Email already registered.' })
  if (error.name === 'ValidationError') {
    return res.status(400).json({ message: Object.values(error.errors)[0].message })
  }
  if (error.type === 'entity.parse.failed') return res.status(400).json({ message: 'Invalid JSON.' })
  if (error.status >= 400 && error.status < 500) {
    return res.status(error.status).json({ message: error.message })
  }
  console.error(req.method, req.path, error.name)
  res.status(500).json({ message: 'Server error. Please try again.' })
}
