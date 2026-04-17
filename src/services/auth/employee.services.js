import { ERP_NEXT_DB_TABLE_NAME } from '../../constants/index.js'

class EmployeeService {
  constructor(db) {
    this.db = db
  }

  /**
   * List employees with optional search filters
   * @param {Object} filters
   * @param {string} filters.search
   * @param {number} filters.page
   * @param {number} filters.limit
   */
  async listEmployees(filters = {}) {
    try {
      const { search, page = 1, limit = 10 } = filters

      const conditions = []
      const values = []

      if (search) {
        conditions.push(
          `(employee LIKE ? OR employee_name LIKE ? OR user_id LIKE ?)`
        )
        values.push(`%${search}%`, `%${search}%`, `%${search}%`)
      }

      const whereClause =
        conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''

      const offset = (Number(page) - 1) * Number(limit)

      const dataQuery = `
        SELECT 
          employee,
          employee_name,
          user_id,
          custom_distance_threshold_int,
          cell_number,
          custom_employee_code,
          creation
        FROM \`${ERP_NEXT_DB_TABLE_NAME.EMPLOYEE}\`
        ${whereClause}
        ORDER BY creation DESC
        LIMIT ? OFFSET ?
      `

      const dataValues = [...values, Number(limit), Number(offset)]
      const rows = await this.db.query(dataQuery, dataValues)

      const countQuery = `
        SELECT COUNT(*) AS total
        FROM \`${ERP_NEXT_DB_TABLE_NAME.EMPLOYEE}\`
        ${whereClause}
      `

      const countResult = await this.db.query(countQuery, values)
      const total = countResult[0]?.total || 0

      return {
        pagination: { 
          page: Number(page),
          limit: Number(limit),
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

export default EmployeeService
