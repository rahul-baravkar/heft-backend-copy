import express from 'express'

import { logger } from '../../logger/index.js'
import { asyncHandler } from '../../utils/index.js'
import { dbManagerView } from '../../db/db-manager.js'
import { SiteService, UserService } from '../../services/index.js'
import { SiteController } from '../../controllers/index.js'
import {
  validate,
  verifyJWT,
  verifyPermission,
} from '../../middlewares/index.js'
import { USER_ROLE } from '../../constants/index.js'
import { UserModel } from '../../models/index.js'

const siteRoutes = express.Router()

const siteService = new SiteService(dbManagerView)
const userService = new UserService(UserModel)
const siteController = new SiteController(siteService, userService, logger)

const routeDefinitions = [
  {
    path: '/',
    method: 'get',
    validators: [verifyJWT, verifyPermission([USER_ROLE.SUPER_ADMIN, USER_ROLE.ADMIN]), validate],
    handler: siteController.list.bind(siteController),
  },
  {
    path: '/site-employee-mapping',
    method: 'get',
    validators: [verifyJWT, verifyPermission([USER_ROLE.SUPER_ADMIN, USER_ROLE.ADMIN]), validate],
    handler: siteController.siteEmployeeMapping.bind(siteController),
  },
  {
    path: '/assigned-equipment',
    method: 'get',
    validators: [verifyJWT, validate],
    handler: siteController.getEmployeeAssignment.bind(siteController),
  },
  {
    path: '/employees',
    method: 'get',
    validators: [verifyJWT, verifyPermission([USER_ROLE.SUPER_ADMIN, USER_ROLE.ADMIN]), validate],
    handler: siteController.getSiteEmployees.bind(siteController),
  },
  {
    path: '/mapping',
    method: 'get',
    validators: [verifyJWT, verifyPermission([USER_ROLE.SUPER_ADMIN, USER_ROLE.ADMIN]), validate],
    handler: siteController.getMappingByEmployeeAndSite.bind(siteController),
  },
  {
    path: '/:siteId',
    method: 'get',
    validators: [verifyJWT, verifyPermission([USER_ROLE.SUPER_ADMIN, USER_ROLE.ADMIN]), validate],
    handler: siteController.getSite.bind(siteController),
  },
]

routeDefinitions.forEach((route) => {
  siteRoutes[route.method](
    route.path,
    ...route.validators,
    asyncHandler((req, res, next) => route.handler(req, res, next))
  )
})

export default siteRoutes
