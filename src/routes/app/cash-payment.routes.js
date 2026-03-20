import express from 'express'

import { logger } from '../../logger/index.js'
import { asyncHandler } from '../../utils/index.js'
import { dbManagerView } from '../../db/db-manager.js'
import { CashPaymentService } from '../../services/index.js'
import { CashPaymentController } from '../../controllers/index.js'
import { validate, verifyJWT } from '../../middlewares/index.js'

const cashPaymentRoutes = express.Router()

const cashPaymentService = new CashPaymentService(dbManagerView)
const cashPaymentController = new CashPaymentController(
  cashPaymentService,
  logger
)

const routeDefinitions = [
  {
    path: '/',
    method: 'get',
    validators: [verifyJWT, validate],
    handler: cashPaymentController.list.bind(cashPaymentController),
  },
  {
    path: '/export',
    method: 'get',
    validators: [verifyJWT, validate],
    handler: cashPaymentController.export.bind(cashPaymentController),
  },
]

routeDefinitions.forEach((route) => {
  cashPaymentRoutes[route.method](
    route.path,
    ...route.validators,
    asyncHandler((req, res, next) => route.handler(req, res, next))
  )
})

export default cashPaymentRoutes
