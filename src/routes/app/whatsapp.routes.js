import { Router } from 'express'

import { logger } from '../../logger/index.js'
import asyncHandler from '../../utils/async-handler.js'
import { MessageModel } from '../../models/index.js'
import { WhatsAppController } from '../../controllers/index.js'
import { MessageServices, WhatsAppService } from '../../services/index.js'

const whatsappRoutes = Router()
const whatsappService = new WhatsAppService()
const messageServices = new MessageServices(MessageModel)
const whatsappController = new WhatsAppController(
  whatsappService,
  messageServices,
  logger
)

const routeDefinitions = [
  {
    path: '/webhook',
    method: 'post',
    validators: [],
    handler: whatsappController.webhook.bind(whatsappController),
  },
  {
    path: '/send-message',
    method: 'post',
    validators: [],
    handler: whatsappController.sendMessage.bind(whatsappController),
  },
  {
    path: '/template',
    method: 'post',
    validators: [],
    handler: whatsappController.createTemplate.bind(whatsappController),
  },
  {
    path: '/template',
    method: 'get',
    validators: [],
    handler: whatsappController.getTemplates.bind(whatsappController),
  },
]

routeDefinitions.forEach((route) => {
  whatsappRoutes[route.method](
    route.path,
    ...route.validators,
    asyncHandler((req, res, next) => route.handler(req, res, next))
  )
})

export default whatsappRoutes
