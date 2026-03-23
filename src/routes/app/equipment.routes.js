import express from 'express'

import { logger } from '../../logger/index.js'
import { asyncHandler } from '../../utils/index.js'
import { USER_ROLE } from '../../constants/index.js'
import { dbManagerView } from '../../db/db-manager.js'
import { EquipmentService } from '../../services/index.js'
import { EquipmentController } from '../../controllers/index.js'
import {
  validate,
  verifyJWT,
  verifyPermission,
} from '../../middlewares/index.js'

const equipmentRoutes = express.Router()

const equipmentService = new EquipmentService(dbManagerView)
const equipmentController = new EquipmentController(equipmentService, logger)

const routeDefinitions = [
  {
    path: '/',
    method: 'get',
    validators: [verifyJWT, verifyPermission([USER_ROLE.SUPER_ADMIN, USER_ROLE.ADMIN]), validate],
    handler: equipmentController.list.bind(equipmentController),
  },
  {
    path: '/analytics',
    method: 'get',
    validators: [verifyJWT, verifyPermission([USER_ROLE.SUPER_ADMIN, USER_ROLE.ADMIN]), validate],
    handler: equipmentController.analytics.bind(equipmentController),
  },
]

routeDefinitions.forEach((route) => {
  equipmentRoutes[route.method](
    route.path,
    ...route.validators,
    asyncHandler((req, res, next) => route.handler(req, res, next))
  )
})

export default equipmentRoutes
