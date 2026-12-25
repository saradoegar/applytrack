import express from 'express'
import cors from 'cors'
import auth from './routes/auth.js'
import applications from './routes/applications.js'
import { handleError } from './middleware/errors.js'

const app = express()
app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }))
app.use(express.json())
app.get('/api/health', (req, res) => res.json({ status: 'ok' }))
app.use('/api/auth', auth)
app.use('/api/applications', applications)
app.use((req, res) => res.status(404).json({ message: 'Route not found.' }))
app.use(handleError)
export default app
