import { MSG } from '../../constants/index.js'
import { ApiError, ApiResponse } from '../../utils/index.js'

class EmployeeCheckinController {
  constructor(employeeCheckinService, logger) {
    this.employeeCheckinService = employeeCheckinService
    this.logger = logger
  }

  async list(req, res) {
    const { _id: userId, employeeId } = req.user
    const query = req.query

    this.logger.info({
      msg: 'EMPLOYEE_CHECKIN_LIST',
      employeeId,
      userId,
      query,
    })

    const list = await this.employeeCheckinService.list({
      query: { ...query, employee: employeeId },
    })

    return res
      .status(200)
      .json(
        new ApiResponse(200, list, 'Employee checkin list fetched successfully')
      )
  }

  async attendance(req, res) {
    const { _id: userId } = req.user
    const query = req.query

    this.logger.info({
      msg: 'EMPLOYEE_ATTENDANCE',
      userId,
      query,
    })

    const list = await this.employeeCheckinService.attendance({ query })

    return res
      .status(200)
      .json(
        new ApiResponse(200, list, 'Employee attendance fetched successfully')
      )
  }

  async analysis(req, res) {
    const { _id: userId, employeeId } = req.user
    const query = req.query

    this.logger.info({
      msg: 'EMPLOYEE_ANALYSIS_CHECKIN_LIST',
      employeeId,
      userId,
      query,
    })

    const rows = await this.employeeCheckinService.employeeCheckinAnalysis({
      query,
    })

    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          rows,
          'Employee checkin analysis fetched successfully'
        )
      )
  }
}

export default EmployeeCheckinController
