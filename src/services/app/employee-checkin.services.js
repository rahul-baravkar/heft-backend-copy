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
        conditions.push('DATE(creation) >= DATE(?)')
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
          DATE_FORMAT(creation,'%Y-%m-%d %H:%i:%s') AS creation,
          DATE_FORMAT(time,'%Y-%m-%d %H:%i:%s') AS time,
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
    const {
      startDate,
      endDate,
      search = '',
      equipment = '',
      site = '',
      page = 1,
      limit = 10,
    } = query

    const offset = (page - 1) * limit

    // Ensure MySQL session uses IST
    await this.model.executeQuery(`SET time_zone = '+05:30'`)

    let searchCondition = ''
    let filterCondition = ''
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

    if (equipment !== 'all' && equipment) {
      filterCondition += ` AND BINARY TRIM(eq.name) = TRIM(?) `
      queryParams.push(equipment.trim())
    }

    if (site !== 'all' && site) {
      filterCondition += ` AND BINARY TRIM(s.name) = TRIM(?) `
      queryParams.push(site.trim())
    }

    const dbQuery = `
      SELECT 
          ec.employee,
          e.employee_name,
          e.user_id,
          s.name AS site,
          s.site_name,
          eq.equipment_name,
          eq.name AS equipment,
  
          DATE_FORMAT(MIN(ec.time),'%Y-%m-%d %H:%i:%s') AS first_checkin,
          DATE_FORMAT(MAX(next_out.time),'%Y-%m-%d %H:%i:%s') AS last_checkout,
  
          SEC_TO_TIME(
            SUM(TIMESTAMPDIFF(SECOND, ec.time, next_out.time))
          ) AS total_working_time,
  
          ROUND(
            SUM(TIMESTAMPDIFF(SECOND, ec.time, next_out.time)) / 3600,
            2
          ) AS total_working_hours
  
      FROM \`${ERP_NEXT_DB_TABLE_NAME.EMPLOYEE_CHECKIN}\` ec
  
      JOIN \`${ERP_NEXT_DB_TABLE_NAME.EMPLOYEE}\` e 
        ON e.name = ec.employee
  
      LEFT JOIN \`${ERP_NEXT_DB_TABLE_NAME.SITES}\` s
        ON s.name = ec.site
  
      LEFT JOIN \`${ERP_NEXT_DB_TABLE_NAME.EQUIPMENTS}\` eq
        ON eq.name = ec.equipment
  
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
        ${filterCondition}
  
      GROUP BY 
          ec.employee,
          e.employee_name,
          e.user_id,
          s.name,
          eq.name
  
      ORDER BY ec.employee
      LIMIT ? OFFSET ?
    `

    const dataParams = [...queryParams, Number(limit), Number(offset)]

    const countQuery = `
      SELECT COUNT(*) as total FROM (
        SELECT 
          ec.employee,
          s.name AS site,
          eq.name AS equipment
  
        FROM \`${ERP_NEXT_DB_TABLE_NAME.EMPLOYEE_CHECKIN}\` ec
  
        JOIN \`${ERP_NEXT_DB_TABLE_NAME.EMPLOYEE}\` e 
          ON e.name = ec.employee
  
        LEFT JOIN \`${ERP_NEXT_DB_TABLE_NAME.SITES}\` s
          ON s.name = ec.site
  
        LEFT JOIN \`${ERP_NEXT_DB_TABLE_NAME.EQUIPMENTS}\` eq
          ON eq.name = ec.equipment
  
        WHERE ec.log_type = 'IN'
          AND DATE(ec.time) BETWEEN ? AND ?
          ${searchCondition}
          ${filterCondition}
  
        GROUP BY 
          ec.employee,
          s.name,
          eq.name
      ) as counted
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

  async employeeCheckinAnalysis01() {
    const sql = `
      SELECT 
          e.name AS employee_id,
          e.employee_name,
          DATE(ec.time) AS date,
          ec.log_type
      FROM \`tabEmployee\` e
      LEFT JOIN \`tabEmployee Checkin\` ec 
          ON ec.employee = e.name
          AND ec.time >= DATE_FORMAT(CURDATE(), '%Y-%m-01')
          AND ec.time < DATE_FORMAT(CURDATE() + INTERVAL 1 MONTH, '%Y-%m-01')
      ORDER BY e.employee_name, ec.time
    `

    const rows = await this.model.executeQuery(sql)

    const month = new Date().getMonth()
    const year = new Date().getFullYear()

    const daysInMonth = new Date(year, month + 1, 0).getDate()

    const employees = {}

    for (const row of rows) {
      if (!employees[row.employee_id]) {
        employees[row.employee_id] = {
          employeeName: row.employee_name,
          records: [],
          totalIn: 0,
          totalOut: 0,
        }

        for (let d = 1; d <= daysInMonth; d++) {
          const date = new Date(year, month, d)

          employees[row.employee_id].records.push({
            date: date.toLocaleDateString('en-GB', {
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            }),
            in: 'No',
            out: 'No',
          })
        }
      }

      if (row.date) {
        const dayIndex = new Date(row.date).getDate() - 1
        const record = employees[row.employee_id].records[dayIndex]

        if (row.log_type === 'IN') {
          record.in = 'Yes'
          employees[row.employee_id].totalIn++
        }

        if (row.log_type === 'OUT') {
          record.out = 'Yes'
          employees[row.employee_id].totalOut++
        }
      }
    }

    return Object.values(employees)
  }

  async employeeCheckinAnalysis({ query }) {
    const page = Number(query.page) || 1
    const limit = Number(query.limit) || 10
    const offset = (page - 1) * limit
    const search = query.search || ''

    await this.model.executeQuery(`SET time_zone = '+05:30'`)

    const params = []
    let searchCondition = ''

    if (search) {
      searchCondition = `WHERE e.employee_name LIKE ?`
      params.push(`%${search}%`)
    }

    // Step 1: Paginate employees only (no checkin join here)
    const employeesSql = `
      SELECT 
          e.name AS employee_id,
          e.employee_name,
          e.cell_number,
          e.custom_employee_code,
          e.user_id
      FROM \`tabEmployee\` e
      ${searchCondition}
      ORDER BY e.employee_name
      LIMIT ? OFFSET ?
    `
    const employeeRows = await this.model.executeQuery(employeesSql, [
      ...params,
      limit,
      offset,
    ])

    // Step 2: Count total employees for pagination
    const countSql = `
      SELECT COUNT(*) as total 
      FROM \`tabEmployee\` e
      ${searchCondition}
    `
    const [{ total }] = await this.model.executeQuery(countSql, params)

    if (employeeRows.length === 0) {
      return {
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
        data: [],
      }
    }

    // Step 3: Fetch checkins only for current page's employees
    const employeeIds = employeeRows.map((e) => e.employee_id)
    const placeholders = employeeIds.map(() => '?').join(', ')

    const checkinSql = `
      SELECT 
          ec.employee,
          eq.equipment_name,
          DATE_FORMAT(ec.time, '%Y-%m-%d') AS date,
          DAY(ec.time) AS day_index,
          ec.log_type
      FROM \`tabEmployee Checkin\` ec
      LEFT JOIN \`tabEquipments\` eq ON ec.equipment = eq.name
      WHERE ec.employee IN (${placeholders})
        AND ec.time >= DATE_FORMAT(CURDATE(), '%Y-%m-01')
        AND ec.time < DATE_FORMAT(CURDATE() + INTERVAL 1 MONTH, '%Y-%m-01')
      ORDER BY ec.employee, ec.time
    `
    const checkinRows = await this.model.executeQuery(checkinSql, employeeIds)

    // Step 4: Build checkin lookup map  { employee_id -> [checkin rows] }
    const checkinMap = {}
    for (const row of checkinRows) {
      if (!checkinMap[row.employee]) checkinMap[row.employee] = []
      checkinMap[row.employee].push(row)
    }

    // Step 5: Build final response
    const month = new Date().getMonth()
    const year = new Date().getFullYear()
    const daysInMonth = new Date(year, month + 1, 0).getDate()

    const data = employeeRows.map((emp) => {
      const records = []
      for (let d = 1; d <= daysInMonth; d++) {
        const date = new Date(year, month, d)
        records.push({
          date: date.toLocaleDateString('en-GB', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
            timeZone: 'Asia/Kolkata',
          }),
          in: 'No',
          out: 'No',
        })
      }

      let totalIn = 0
      let totalOut = 0
      let equipmentName = null

      const empCheckins = checkinMap[emp.employee_id] || []
      for (const row of empCheckins) {
        if (!equipmentName && row.equipment_name)
          equipmentName = row.equipment_name

        if (row.day_index) {
          const dayIndex = row.day_index - 1
          const record = records[dayIndex]

          if (row.log_type === 'IN') {
            record.in = 'Yes'
            totalIn++
          }
          if (row.log_type === 'OUT') {
            record.out = 'Yes'
            totalOut++
          }
        }
      }

      return {
        employeeId: emp.employee_id,
        employeeName: emp.employee_name,
        employeeCode: emp.custom_employee_code,
        phoneNumber: emp.cell_number,
        email: emp.user_id,
        equipmentName,
        records,
        totalIn,
        totalOut,
      }
    })

    return {
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
      data,
    }
  }
}

export default EmployeeCheckinService
