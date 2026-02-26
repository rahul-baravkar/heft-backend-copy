import { ERP_NEXT_DB_TABLE_NAME } from '../../constants/index.js'

class EmployeeCheckinService {
  constructor(model) {
    this.model = model
  }

  async list({ query }) {
    try {
      let { page = 1, limit = 10, employee, creation } = query

      page = Number(page) > 0 ? Number(page) : 1
      limit = Number(limit) > 0 ? Number(limit) : 10

      const offset = (page - 1) * limit

      const conditions = []
      const params = []

      if (creation) {
        conditions.push('creation >= ?')
        params.push(creation)
      }

      if (employee) {
        conditions.push('employee = ?')
        params.push(employee)
      }

      const whereClause = conditions.length
        ? `WHERE ${conditions.join(' AND ')}`
        : ''

      const dataQuery = `
        SELECT 
          creation,
          time,
          log_type,
          name,
          employee
        FROM \`${ERP_NEXT_DB_TABLE_NAME.EMPLOYEE_CHECKIN}\`
        ${whereClause}
        ORDER BY creation DESC
        LIMIT ? OFFSET ?
      `

      const rows = await this.model.executeQuery(dataQuery, [
        ...params,
        limit,
        offset,
      ])

      const countQuery = `
        SELECT COUNT(*) AS total
        FROM \`${ERP_NEXT_DB_TABLE_NAME.EMPLOYEE_CHECKIN}\`
        ${whereClause}
      `

      const countResult = await this.model.executeQuery(countQuery, params)
      const total = countResult[0]?.total || 0

      return {
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
          count: rows.length,
        },
        data: rows,
      }
    } catch (error) {
      throw error
    }
  }
}

export default EmployeeCheckinService
