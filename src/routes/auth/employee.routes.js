import express from 'express'

import logger from '../../logger/winston.logger.js'
import { USER_ROLE } from '../../constants/index.js'
import { dbManagerView } from '../../db/db-manager.js'
import asyncHandler from '../../utils/async-handler.js'
import { EmployeeService, UserService } from '../../services/index.js'
import { EmployeeController } from '../../controllers/index.js'
import validate from '../../middlewares/validate.middleware.js'
import {
  verifyJWT,
  verifyPermission,
} from '../../middlewares/auth.middleware.js'
import { UserModel } from '../../models/index.js'

const employeeRoutes = express.Router()

const employeeService = new EmployeeService(dbManagerView)
const userService = new UserService(UserModel)

const employeeController = new EmployeeController(
  employeeService,
  userService,
  logger
)

const routeDefinitions = [
  {
    path: '/',
    method: 'get',
    validators: [verifyJWT, verifyPermission([USER_ROLE.SUPER_ADMIN, USER_ROLE.ADMIN]), validate],
    handler: employeeController.list.bind(employeeController),
  },
]

routeDefinitions.forEach((route) => {
  employeeRoutes[route.method](
    route.path,
    ...route.validators,
    asyncHandler((req, res, next) => route.handler(req, res, next))
  )
})

export default employeeRoutes
