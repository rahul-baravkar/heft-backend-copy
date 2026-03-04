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

    // Run independent queries in parallel
    const [heftEmployee, dbUserCount] = await Promise.all([
      this.employeeService.listEmployees(query),
      this.userService.getDocCount(),
    ])

    const employeeIds = heftEmployee?.data?.map((e) => e.employee)

    // Depends on employeeIds → must stay sequential
    const dbUsers =
      await this.userService.getUserListWithEmployeeIds(employeeIds)

    const result = heftEmployee.data.map((e) => {
      const user = dbUsers.find((u) => u.employeeId === e.employee)
      return {
        ...user,
        fullName: e.employee_name,
        employeeId: e.employee,
        email: e.user_id,
        phoneNumber: e.cell_number,
        locationThreshold: e.custom_distance_threshold_int,
        employeeCode: e.custom_employee_code,
        isHeftUser: !!user,
      }
    })

    return res.status(200).json(
      new ApiResponse(
        200,
        {
          employee: result,
          pagination: {
            ...heftEmployee.pagination,
          },
          statistics: {
            total: heftEmployee.pagination.total,
            pending: Math.max(heftEmployee.pagination.total - dbUserCount, 0),
            accepted: dbUserCount,
          },
        },
        'Employee list fetched successfully'
      )
    )
  }
}

export default EmployeeController
