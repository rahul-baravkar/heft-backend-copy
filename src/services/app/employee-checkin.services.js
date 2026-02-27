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

  async attendance({ query }) {
    const { startDate, endDate, search = '', page = 1, limit = 10 } = query

    const offset = (page - 1) * limit

    let searchCondition = ''
    const queryParams = [startDate, endDate]

    if (search) {
      searchCondition = `
        AND (
          ec.employee LIKE ?
          OR e.employee_name LIKE ?
          OR e.user_id LIKE ?
        )
      `
      const searchValue = `%${search}%`
      queryParams.push(searchValue, searchValue, searchValue)
    }

    // Main Data Query
    const dbQuery = `
      SELECT 
          ec.employee,
          e.employee_name,
          e.user_id,
          SEC_TO_TIME(SUM(TIMESTAMPDIFF(SECOND, ec.time, next_out.time))) AS total_working_time,
          ROUND(SUM(TIMESTAMPDIFF(SECOND, ec.time, next_out.time)) / 3600, 2) AS total_working_hours
      FROM \`${ERP_NEXT_DB_TABLE_NAME.EMPLOYEE_CHECKIN}\` ec
      JOIN \`${ERP_NEXT_DB_TABLE_NAME.EMPLOYEE}\` e 
          ON e.name = ec.employee
      JOIN \`${ERP_NEXT_DB_TABLE_NAME.EMPLOYEE_CHECKIN}\` next_out
          ON next_out.employee = ec.employee
          AND next_out.log_type = 'OUT'
          AND next_out.time = (
              SELECT MIN(t2.time)
              FROM \`${ERP_NEXT_DB_TABLE_NAME.EMPLOYEE_CHECKIN}\` t2
              WHERE t2.employee = ec.employee
                AND t2.log_type = 'OUT'
                AND t2.time > ec.time
          )
      WHERE ec.log_type = 'IN'
        AND DATE(ec.time) BETWEEN ? AND ?
        ${searchCondition}
      GROUP BY ec.employee, e.employee_name, e.user_id
      ORDER BY ec.employee
      LIMIT ? OFFSET ?;
    `

    const dataParams = [...queryParams, Number(limit), Number(offset)]

    // Count Query (important for pagination)
    const countQuery = `
      SELECT COUNT(*) as total FROM (
          SELECT ec.employee
          FROM \`${ERP_NEXT_DB_TABLE_NAME.EMPLOYEE_CHECKIN}\` ec
          JOIN \`${ERP_NEXT_DB_TABLE_NAME.EMPLOYEE}\` e 
              ON e.name = ec.employee
          WHERE ec.log_type = 'IN'
            AND DATE(ec.time) BETWEEN ? AND ?
            ${searchCondition}
          GROUP BY ec.employee
      ) as counted;
    `

    const [data, countResult] = await Promise.all([
      this.model.executeQuery(dbQuery, dataParams),
      this.model.executeQuery(countQuery, queryParams),
    ])

    const total = countResult?.[0]?.total || 0

    return {
      data,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        totalPages: Math.ceil(total / limit),
      },
    }
  }
}

export default EmployeeCheckinService
