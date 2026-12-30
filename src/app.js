import express from 'express'
import healthRouter from './routes/health.router.js'
import eventsRouter from './routes/events.router.js'
import sessionsRouter from './routes/sessions.router.js'
import cookieParser from 'cookie-parser'
import passport from 'passport'
import { initializePassport } from './config/passport.config.js'
import usersRouter from './routes/users.router.js'




const app = express()

app.use(express.json())
app.use(cookieParser())
app.use(express.urlencoded({ extended: true }))
initializePassport()
app.use(passport.initialize())

app.use('/api/health', healthRouter)
app.use('/api/events', eventsRouter)
app.use('/api/sessions', sessionsRouter)
app.use('/api/users', usersRouter)



app.use((req, res) => {
  return res.status(404).json({ status: 'error', message: 'Ruta no encontrada' })
})

export default app
