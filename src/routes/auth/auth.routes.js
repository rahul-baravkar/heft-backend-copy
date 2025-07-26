import express from 'express'

import { logger } from '../../logger/index.js'
import { UserModel } from '../../models/index.js'
import { asyncHandler } from '../../utils/index.js'
import { validate } from '../../middlewares/index.js'
import { AuthController } from '../../controllers/index.js'
import {
  HashService,
  MailgenService,
  NotificationService,
  TokenService,
  UploadService,
  UserService,
} from '../../services/index.js'
import {
  loginValidator,
  passwordValidator,
  registerValidator,
  emailValidator,
  tokenValidator,
} from '../../validators/auth/user.validators.js'

const authRoutes = express.Router()
const hashService = new HashService()
const tokenService = new TokenService()
const uploadService = new UploadService()
const userService = new UserService(UserModel)
const mailgenService = new MailgenService()
const notificationService = new NotificationService()

const authController = new AuthController(
  userService,
  tokenService,
  hashService,
  notificationService,
  mailgenService,
  uploadService,
  logger
)

authRoutes.post(
  '/register',
  registerValidator,
  validate,
  asyncHandler((req, res, next) => authController.register(req, res, next))
)

authRoutes.post(
  '/verify-email',
  passwordValidator,
  validate,
  asyncHandler((req, res, next) => authController.verifyEmail(req, res, next))
)

authRoutes.post(
  '/login',
  loginValidator,
  validate,
  asyncHandler((req, res, next) => authController.login(req, res, next))
)

authRoutes.post(
  '/forgot-password',
  emailValidator,
  validate,
  asyncHandler((req, res, next) =>
    authController.forgotPassword(req, res, next)
  )
)

authRoutes.post(
  '/reset-password',
  passwordValidator,
  validate,
  asyncHandler((req, res, next) => authController.resetPassword(req, res, next))
)

authRoutes.post(
  '/me',
  tokenValidator,
  validate,
  asyncHandler((req, res, next) => authController.me(req, res, next))
)

export default authRoutes
