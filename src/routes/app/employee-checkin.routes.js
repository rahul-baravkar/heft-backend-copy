import express from 'express'

import { logger } from '../../logger/index.js'
import { asyncHandler } from '../../utils/index.js'
import { dbManagerView } from '../../db/db-manager.js'
import { EmployeeCheckinService } from '../../services/index.js'
import { EmployeeCheckinController } from '../../controllers/index.js'
import {
  validate,
  verifyJWT,
  verifyPermission,
} from '../../middlewares/index.js'
import { USER_ROLE } from '../../constants/index.js'

const employeeCheckinRoutes = express.Router()

const employeeCheckinService = new EmployeeCheckinService(dbManagerView)
const employeeCheckinController = new EmployeeCheckinController(
  employeeCheckinService,
  logger
)

const routeDefinitions = [
  {
    path: '/',
    method: 'get',
    validators: [verifyJWT, validate],
    handler: employeeCheckinController.list.bind(employeeCheckinController),
  },
  {
    path: '/attendance',
    method: 'get',
    validators: [verifyJWT, verifyPermission([USER_ROLE.SUPER_ADMIN, USER_ROLE.ADMIN]), validate],
    handler: employeeCheckinController.attendance.bind(
      employeeCheckinController
    ),
  },
  {
    path: '/analysis',
    method: 'get',
    validators: [verifyJWT, verifyPermission([USER_ROLE.SUPER_ADMIN, USER_ROLE.ADMIN]), validate],
    handler: employeeCheckinController.analysis.bind(employeeCheckinController),
  },
]

routeDefinitions.forEach((route) => {
  employeeCheckinRoutes[route.method](
    route.path,
    ...route.validators,
    asyncHandler((req, res, next) => route.handler(req, res, next))
  )
})

export default employeeCheckinRoutes
