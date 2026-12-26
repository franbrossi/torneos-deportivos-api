import { env } from './config/config.js'
import { connectDB } from './config/database.js'
import app from './app.js'

const startServer = async () => {
  await connectDB()

  app.listen(env.port, () => {
    console.log(`Servidor corriendo en http://localhost:${env.port} (${env.nodeEnv})`)
  })
}

startServer()
