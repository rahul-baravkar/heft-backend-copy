import { ApiResponse } from '../../utils/index.js'

class EquipmentController {
  constructor(equipmentService, logger) {
    this.equipmentService = equipmentService
    this.logger = logger
  }

  async list(req, res) {
    const { _id: userId } = req.user
    const query = req.query

    this.logger.info({
      msg: 'EQUIPMENT_LIST',
      query,
      userId,
    })

    const list = await this.equipmentService.list({ query })

    return res
      .status(200)
      .json(new ApiResponse(200, list, 'Equipment list fetched successfully'))
  }
  async analytics(req, res) {
    const { _id: userId } = req.user

    this.logger.info({
      msg: 'EQUIPMENT_ANALYTICS',
      userId,
    })

    const data = await this.equipmentService.analytics()

    return res
      .status(200)
      .json(
        new ApiResponse(200, data, 'Equipment analytics fetched successfully')
      )
  }
}

export default EquipmentController
