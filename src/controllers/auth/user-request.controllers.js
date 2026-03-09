import { ApiResponse } from '../../utils/index.js'

class UserRequestController {
  constructor(userRequestService, hashService, logger) {
    this.userRequestService = userRequestService
    this.hashService = hashService
    this.logger = logger
  }

  async list(req, res) {
    const { email } = req.user
    const query = req.query

    this.logger.info({ msg: 'USER_REQUEST_LIST', query, email })

    const list = await this.userRequestService.list(query)
    return res
      .status(200)
      .json(new ApiResponse(200, list, 'User request featched successfully'))
  }

  async create(req, res) {
    const data = req.body
    this.logger.info({ msg: 'USER_REQUEST_CREATE', data })
    const hashPassword = await this.hashService.hashData(data.password)
    const request = await this.userRequestService.create({
      ...data,
      password: hashPassword,
    })
    return res
      .status(201)
      .json(new ApiResponse(201, request, 'User request created successfully'))
  }
}

export default UserRequestController
