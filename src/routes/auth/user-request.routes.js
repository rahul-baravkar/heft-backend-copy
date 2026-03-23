import express from 'express'

import { logger } from '../../logger/index.js'
import { UserRequestModel } from '../../models/index.js'
import { asyncHandler } from '../../utils/index.js'
import { USER_ROLE } from '../../constants/index.js'
import { UserRequestController } from '../../controllers/index.js'
import {
  validate,
  verifyJWT,
  verifyPermission,
} from '../../middlewares/index.js'
import { HashService, UserRequestService } from '../../services/index.js'
import { userRequestValidator } from '../../validators/auth/user.validators.js'

const userRequestRoutes = express.Router()

const hashService = new HashService()
const userRequestService = new UserRequestService(UserRequestModel)

const userRequestController = new UserRequestController(
  userRequestService,
  hashService,
  logger
)

const routeDefinitions = [
  {
    path: '/',
    method: 'post',
    validators: [userRequestValidator, validate],
    handler: userRequestController.create.bind(userRequestController),
  },
  {
    path: '/',
    method: 'get',
    validators: [verifyJWT, verifyPermission([USER_ROLE.SUPER_ADMIN, USER_ROLE.ADMIN]), validate],
    handler: userRequestController.list.bind(userRequestController),
  },
]

routeDefinitions.forEach((route) => {
  userRequestRoutes[route.method](
    route.path,
    ...route.validators,
    asyncHandler((req, res, next) => route.handler(req, res, next))
  )
})

export default userRequestRoutes
