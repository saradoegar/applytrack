import 'dotenv/config'
import app from './app.js'
import { connectDatabase } from './config/database.js'

const port = Number(process.env.PORT || 5000)
try {
  await connectDatabase()
  app.listen(port, () => console.info('ApplyTrack API listening on port', port))
} catch (error) {
  console.error(error.message.startsWith('Missing ') ? error.message : 'Startup failed. Check MongoDB access and server settings.', error.name)
  process.exit(1)
}
