import cors from 'cors'
import express from 'express'
import passport from 'passport'
import session from 'express-session'

import { ENV } from './config/index.js'
import { connectDB } from './db/index.js'
import { logger } from './logger/index.js'
import { authRoutes } from './routes/index.js'
import { ApiResponse, asyncHandler } from './utils/index.js'
import { configureGoogleStrategy } from './services/index.js'
import { errorHandler, morganMiddleware } from './middlewares/index.js'

const app = express()

app.use(morganMiddleware)

app.use(
  cors({
    origin: '*',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
)

app.use(express.json())
app.use(express.static('public'))

app.use(
  session({
    secret: ENV.SESSION_SECRET_KEY,
    resave: false,
    saveUninitialized: true,
  })
)

app.use(passport.initialize())
app.use(passport.session())

configureGoogleStrategy()

app.get(
  '/',
  asyncHandler((_, res) =>
    res.status(200).json(new ApiResponse(200, { msg: 'Hello from server!' }))
  )
)

app.get(
  '/auth/google',
  passport.authenticate('google', { scope: ['profile', 'email'] })
)

app.get(
  '/auth/google/callback',
  passport.authenticate('google', { session: false }),
  (req, res) => {
    if (!req.user) return res.redirect(`${ENV.FRONTEND_URL}/auth/sign-up`)
    const token = req.user?.accessToken
    res.redirect(`${ENV.FRONTEND_URL}/auth/verify?token=${token}`)
  }
)

app.use('/api/v1/auth', authRoutes)

app.use(errorHandler)

const startServer = async () => {
  try {
    await connectDB()
    logger.info({ msg: '✅ DB connected' })
    app.listen(ENV.APP_PORT || 5500, () =>
      logger.info({
        msg: `🚀 Server running at http://localhost:${ENV.APP_PORT}`,
      })
    )
  } catch (error) {
    logger.error({ error: error.message })
    process.exit(1)
  }
}

startServer()

export default app
