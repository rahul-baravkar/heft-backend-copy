import { ApiResponse } from '../../utils/index.js'

class SiteController {
  constructor(siteService, logger) {
    this.siteService = siteService
    this.logger = logger
  }

  async list(req, res) {
    const { _id: userId } = req.user
    const query = req.query

    this.logger.info({
      msg: 'SITE_LIST',
      query,
      userId,
    })

    const list = await this.siteService.list({ query })

    return res
      .status(200)
      .json(new ApiResponse(200, list, 'Site list fetched successfully'))
  }

  async siteEmployeeMapping(req, res) {
    const { _id: userId } = req.user
    const query = req.query

    this.logger.info({
      msg: 'SITE_EMPLOYEE_MAPPING_LIST',
      query,
      userId,
    })

    const list = await this.siteService.siteEmployeeMapping({ query })

    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          list,
          'Site empllyee mapping list fetched successfully'
        )
      )
  }
}

export default SiteController
