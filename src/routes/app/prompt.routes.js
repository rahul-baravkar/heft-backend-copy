import { Router } from 'express'

import { logger } from '../../logger/index.js'
import { PromptModel } from '../../models/index.js'
import asyncHandler from '../../utils/async-handler.js'
import { PromptService } from '../../services/index.js'
import { PromptController } from '../../controllers/index.js'
import { validate, verifyJWT } from '../../middlewares/index.js'

const promptRoutes = Router()
const promptService = new PromptService(PromptModel)
const promptController = new PromptController(promptService, logger)

const routeDefinitions = [
  {
    path: '/',
    method: 'get',
    validators: [verifyJWT, validate],
    handler: promptController.list.bind(promptController),
  },
  {
    path: '/',
    method: 'post',
    validators: [verifyJWT, validate],
    handler: promptController.create.bind(promptController),
  },
  {
    path: '/:promptId',
    method: 'get',
    validators: [verifyJWT, validate],
    handler: promptController.get.bind(promptController),
  },
  {
    path: '/:promptId',
    method: 'put',
    validators: [verifyJWT, validate],
    handler: promptController.update.bind(promptController),
  },
  {
    path: '/:promptId',
    method: 'delete',
    validators: [verifyJWT, validate],
    handler: promptController.delete.bind(promptController),
  },
]

routeDefinitions.forEach((route) => {
  promptRoutes[route.method](
    route.path,
    ...route.validators,
    asyncHandler((req, res, next) => route.handler(req, res, next))
  )
})

export default promptRoutes
