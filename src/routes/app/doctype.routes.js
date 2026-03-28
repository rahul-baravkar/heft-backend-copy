import express from 'express'

import { logger } from '../../logger/index.js'
import { asyncHandler } from '../../utils/index.js'
import { USER_ROLE } from '../../constants/index.js'
import { DoctypeController } from '../../controllers/index.js'
import {
  validate,
  verifyJWT,
  verifyPermission,
} from '../../middlewares/index.js'

const doctypeRoutes = express.Router()

const doctypeController = new DoctypeController(logger)

const routeDefinitions = [
  {
    path: '/create',
    method: 'post',
    validators: [verifyJWT, validate],
    handler: doctypeController.createDoc.bind(doctypeController),
  },
  {
    path: '/delete',
    method: 'post',
    validators: [
      verifyJWT,
      verifyPermission([USER_ROLE.SUPER_ADMIN, USER_ROLE.ADMIN]),
      validate,
    ],
    handler: doctypeController.deleteDoc.bind(doctypeController),
  },
  {
    path: '/update',
    method: 'post',
    validators: [
      verifyJWT,
      verifyPermission([USER_ROLE.SUPER_ADMIN, USER_ROLE.ADMIN]),
      validate,
    ],
    handler: doctypeController.updateDoc.bind(doctypeController),
  },
  {
    path: '/bulk',
    method: 'post',
    validators: [
      verifyJWT,
      verifyPermission([USER_ROLE.SUPER_ADMIN, USER_ROLE.ADMIN]),
      validate,
    ],
    handler: doctypeController.bulk.bind(doctypeController),
  },
]

routeDefinitions.forEach((route) => {
  doctypeRoutes[route.method](
    route.path,
    ...route.validators,
    asyncHandler((req, res, next) => route.handler(req, res, next))
  )
})

export default doctypeRoutes
