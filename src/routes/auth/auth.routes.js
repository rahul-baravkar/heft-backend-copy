import express from 'express'

import { logger } from '../../logger/index.js'
import { UserModel, UserRequestModel } from '../../models/index.js'
import { asyncHandler } from '../../utils/index.js'
import { USER_ROLE } from '../../constants/index.js'
import { AuthController } from '../../controllers/index.js'
import {
  validate,
  verifyJWT,
  verifyPermission,
} from '../../middlewares/index.js'
import {
  HashService,
  MailgenService,
  NotificationService,
  TokenService,
  UserRequestService,
  UserService,
} from '../../services/index.js'
import {
  changePasswordValidator,
  emailValidator,
  loginValidator,
  passwordValidator,
  tokenValidator,
} from '../../validators/auth/user.validators.js'

const authRoutes = express.Router()

const hashService = new HashService()
const tokenService = new TokenService()
const userService = new UserService(UserModel)
const mailgenService = new MailgenService()
const notificationService = new NotificationService()
const userRequestService = new UserRequestService(UserRequestModel)

const authController = new AuthController(
  userService,
  userRequestService,
  tokenService,
  hashService,
  notificationService,
  mailgenService,
  logger
)

const routeDefinitions = [
  {
    path: '/:userId',
    method: 'put',
    validators: [verifyJWT, verifyPermission([USER_ROLE.SUPER_ADMIN, USER_ROLE.ADMIN]), validate],
    handler: authController.update.bind(authController),
  },
  {
    path: '/',
    method: 'post',
    validators: [verifyJWT, verifyPermission([USER_ROLE.SUPER_ADMIN, USER_ROLE.ADMIN]), validate],
    handler: authController.create.bind(authController),
  },
  {
    path: '/login',
    method: 'post',
    validators: [loginValidator, validate],
    handler: authController.login.bind(authController),
  },
  {
    path: '/forgot-password',
    method: 'post',
    validators: [emailValidator, validate],
    handler: authController.forgotPassword.bind(authController),
  },
  {
    path: '/reset-password',
    method: 'post',
    validators: [passwordValidator, validate],
    handler: authController.resetPassword.bind(authController),
  },
  {
    path: '/change-password',
    method: 'post',
    validators: [verifyJWT, changePasswordValidator, validate],
    handler: authController.changePassword.bind(authController),
  },
  {
    path: '/me',
    method: 'post',
    validators: [tokenValidator, validate],
    handler: authController.me.bind(authController),
  },
  {
    path: '/bulk',
    method: 'post',
    validators: [verifyJWT, verifyPermission([USER_ROLE.SUPER_ADMIN, USER_ROLE.ADMIN]), validate],
    handler: authController.bulk.bind(authController),
  },
]

routeDefinitions.forEach((route) => {
  authRoutes[route.method](
    route.path,
    ...route.validators,
    asyncHandler((req, res, next) => route.handler(req, res, next))
  )
})

export default authRoutes
