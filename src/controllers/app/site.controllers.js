import { ApiResponse } from '../../utils/index.js'

class SiteController {
  constructor(siteService, userService, logger) {
    this.siteService = siteService
    this.userService = userService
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

  async getEmployeeAssignment(req, res) {
    const { _id: userId, employeeId } = req.user

    this.logger.info({
      msg: 'EMPLOYEE_ASSIGNMENT',
      employeeId,
      userId,
    })

    const list = await this.siteService.getLatestEmployeeAssignment({
      query: { employee: employeeId },
    })

    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          list,
          'Employee equipment assignment fetched successfully'
        )
      )
  }

  async getSiteEmployees(req, res) {
    const { _id: userId } = req.user
    const query = req.query

    this.logger.info({
      msg: 'GET_SITE_EMPLOYEES',
      query,
      userId,
    })

    const [list, dbUserCount] = await Promise.all([
      this.siteService.getSiteEmployees({ query }),
      this.userService.getDocCount(),
    ])

    const employeeIds = list.data.map((row) => row.employee)

    const dbUsers =
      await this.userService.getUserListWithEmployeeIds(employeeIds)

    const result = list.data.map((row) => {
      const user = dbUsers.find((u) => u.employeeId === row.employee)
      return {
        ...user,
        employeeId: row.employee,
        fullName: row.employee_name,
        email: row.user_id,
        phoneNumber: row.cell_number,
        locationThreshold: row.custom_distance_threshold_int,
        employeeCode: row.custom_employee_code,
        mappingId: row.mapping_id,
        isHeftUser: !!user,
        panNumber: row.pan_number,
        aadhaarNumber: row.custom_aadhaar_number,
        bankName: row.bank_name,
        acNumber: row.bank_ac_no,
        ifscCode: row.ifsc_code,
        site: {
          siteId: row.site_id,
          siteName: row.site_name,
          city: row.city,
          state: row.state,
          address: row.address,
          longitude: row.longitude,
          latitude: row.latitude,
        },
        equipment: {
          equipmentId: row.equipment_id,
          equipmentName: row.equipment_name,
        },
      }
    })

    return res.status(200).json(
      new ApiResponse(
        200,
        {
          employee: result,
          pagination: {
            ...list.pagination,
          },
          statistics: {
            total: list.employeeTotal,
            pending: Math.max(list.employeeTotal - dbUserCount, 0),
            accepted: dbUserCount,
          },
        },
        'Site employees fetched successfully'
      )
    )
  }

  async getMappingByEmployeeAndSite(req, res) {
    const { _id: userId } = req.user
    const query = req.query

    this.logger.info({
      msg: 'GET_MAPPING_BY_EMPLOYEE_AND_SITE',
      query,
      userId,
    })

    const result = await this.siteService.getMappingByEmployeeAndSite({ query })

    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          result,
          'Site employee mapping fetched successfully'
        )
      )
  }

  async getSite(req, res) {
    const { _id: userId } = req.user
    const { siteId } = req.params

    this.logger.info({
      msg: 'GET_SITE',
      siteId,
      userId,
    })

    const site = await this.siteService.getSite({ query: { siteId } })

    return res
      .status(200)
      .json(new ApiResponse(200, site, 'Site fetched successfully'))
  }
}

export default SiteController
