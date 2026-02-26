import apiClient from './shared/api-client.services.js'
export { apiClient }

import UserService from './auth/user.services.js'
import EmployeeService from './auth/employee.services.js'

import HashService from './shared/hash.services.js'
import TokenService from './shared/token.services.js'
import UploadService from './shared/upload.services.js'
import MailgenService from './shared/mailgon.services.js'
import NotificationService from './shared/notification.services.js'

import EmployeeCheckinService from './app/employee-checkin.services.js'
import EquipmentService from './app/equipment.services.js'
import SiteService from './app/site.services.js'

export { UserService, EmployeeService }

export {
  TokenService,
  HashService,
  NotificationService,
  MailgenService,
  UploadService,
}

export { EmployeeCheckinService, EquipmentService, SiteService }
