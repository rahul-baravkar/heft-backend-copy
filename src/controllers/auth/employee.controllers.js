import { ApiResponse } from '../../utils/index.js'

class EmployeeController {
  constructor(employeeService, userService, logger) {
    this.employeeService = employeeService
    this.userService = userService
    this.logger = logger
  }

  async list(req, res) {
    const { email } = req.user
    const query = req.query

    this.logger.info({ msg: 'EMPLOYEE_LIST', query, email })

    const heftEmployee = await this.employeeService.listEmployees(query)
    const employeeIds = heftEmployee?.data?.map((e) => e.employee)
    const dbUsers =
      await this.userService.getUserListWithEmployeeIds(employeeIds)
    const result = heftEmployee.data.map((e) => {
      const user = dbUsers.find((u) => u.employeeId === e.employee)
      return {
        ...user,
        fullName: e.employee_name,
        employeeId: e.employee,
        email: e.user_id,
        isHeftUser: !!user,
      }
    })

    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          { employee: result, pagination: heftEmployee.pagination },
          'Employee list fetched successfully'
        )
      )
  }
}

export default EmployeeController
