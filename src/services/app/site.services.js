import { ERP_NEXT_DB_TABLE_NAME } from '../../constants/index.js'

class SiteService {
  constructor(model) {
    this.model = model
  }

  async list({ query }) {
    try {
      let { page = 1, limit = 10, search } = query

      page = Number(page)
      limit = Number(limit)

      const offset = (page - 1) * limit

      const conditions = []
      const params = []

      if (search) {
        conditions.push('(site_name LIKE ?)')
        params.push(`%${search}%`)

        conditions.push('(state LIKE ?)')
        params.push(`%${search}%`)

        conditions.push('(city LIKE ?)')
        params.push(`%${search}%`)
      }

      const whereClause = conditions.length
        ? `WHERE ${conditions.join(' OR ')}`
        : ''

      const dataQuery = `
        SELECT name, city, site_name, longitude, latitude, location, address, creation, state
        FROM \`${ERP_NEXT_DB_TABLE_NAME.SITES}\`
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
        FROM \`${ERP_NEXT_DB_TABLE_NAME.SITES}\`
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

  async getSite({ query }) {
    try {
      let { siteId } = query

      const siteQuery = `
          SELECT name, city, site_name, longitude, latitude, location, address, creation, state
          FROM \`${ERP_NEXT_DB_TABLE_NAME.SITES}\`
          WHERE name = ?
        `
      const siteDetail = await this.model.executeQuery(siteQuery, [siteId])

      return siteDetail
    } catch (error) {
      throw error
    }
  }

  async siteEmployeeMapping({ query }) {
    try {
      let { page = 1, limit = 10, site, search } = query

      page = Number(page)
      limit = Number(limit)

      const offset = (page - 1) * limit

      const conditions = ['sem.custom_active = 0']
      const params = []

      // Filter by site
      if (site) {
        conditions.push('sem.site = ?')
        params.push(site)
      }

      // Filter by search (employee name or equipment name)
      if (search) {
        conditions.push('(e.employee_name LIKE ? OR eq.equipment_name LIKE ?)')
        params.push(`%${search}%`, `%${search}%`)
      }

      const whereClause = `WHERE ${conditions.join(' AND ')}`

      const dataQuery = `
        SELECT
          sem.name,
          sem.creation,
          sem.custom_active,

          s.name AS site_id,
          s.site_name,
          s.city,
          s.state,

          e.name AS employee_id,
          e.employee_name,

          eq.name AS equipment_id,
          eq.equipment_name

        FROM \`${ERP_NEXT_DB_TABLE_NAME.SITE_EMPLOYEE_MAAPING}\` sem
  
        LEFT JOIN \`${ERP_NEXT_DB_TABLE_NAME.SITES}\` s 
          ON sem.site = s.name
  
        LEFT JOIN \`${ERP_NEXT_DB_TABLE_NAME.EMPLOYEE}\` e 
          ON sem.employee = e.name
  
        LEFT JOIN \`${ERP_NEXT_DB_TABLE_NAME.EQUIPMENTS}\` eq 
          ON sem.equipment = eq.name
  
        ${whereClause}
  
        ORDER BY sem.creation DESC
        LIMIT ? OFFSET ?
      `

      const rows = await this.model.executeQuery(dataQuery, [
        ...params,
        limit,
        offset,
      ])

      const countQuery = `
        SELECT COUNT(*) AS total
        FROM \`${ERP_NEXT_DB_TABLE_NAME.SITE_EMPLOYEE_MAAPING}\` sem
        LEFT JOIN \`${ERP_NEXT_DB_TABLE_NAME.SITES}\` s ON sem.site = s.name
        LEFT JOIN \`${ERP_NEXT_DB_TABLE_NAME.EMPLOYEE}\` e ON sem.employee = e.name
        LEFT JOIN \`${ERP_NEXT_DB_TABLE_NAME.EQUIPMENTS}\` eq ON sem.equipment = eq.name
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

  async getSiteEmployees({ query }) {
    try {
      let { page = 1, limit = 10, search, site } = query

      page = Number(page)
      limit = Number(limit)

      const offset = (page - 1) * limit

      const conditions = []
      const params = []

      if (site) {
        conditions.push('sem.site = ?')
        params.push(site)
      }

      if (search) {
        conditions.push(
          `(e.cell_number LIKE ? OR e.user_id LIKE ? OR e.employee_name LIKE ? OR e.name LIKE ? OR s.site_name LIKE ? OR eq.equipment_name LIKE ?)`
        )
        params.push(
          `%${search}%`,
          `%${search}%`,
          `%${search}%`,
          `%${search}%`,
          `%${search}%`,
          `%${search}%`
        )
      }

      const whereClause = conditions.length
        ? `WHERE ${conditions.join(' AND ')}`
        : ''

      const dataQuery = `
        SELECT
          sem.name AS mapping_id,
          sem.creation,
          sem.custom_active,

          e.name AS employee,
          e.employee_name,
          e.user_id,
          e.cell_number,
          e.custom_employee_code,
          e.custom_distance_threshold_int,
          e.pan_number,
          e.custom_aadhaar_number,
          e.bank_name,
          e.bank_ac_no,
          e.ifsc_code,

          s.name AS site_id,
          s.site_name,
          s.city,
          s.state,
          s.address,
          s.longitude,
          s.latitude,

          eq.name AS equipment_id,
          eq.equipment_name

        FROM \`${ERP_NEXT_DB_TABLE_NAME.EMPLOYEE}\` e

        LEFT JOIN \`${ERP_NEXT_DB_TABLE_NAME.SITE_EMPLOYEE_MAAPING}\` sem
          ON sem.employee = e.name AND sem.custom_active = 0

        LEFT JOIN \`${ERP_NEXT_DB_TABLE_NAME.SITES}\` s
          ON sem.site = s.name

        LEFT JOIN \`${ERP_NEXT_DB_TABLE_NAME.EQUIPMENTS}\` eq
          ON sem.equipment = eq.name

        ${whereClause}

        ORDER BY e.creation DESC
        LIMIT ? OFFSET ?
      `

      const rows = await this.model.executeQuery(dataQuery, [
        ...params,
        limit,
        offset,
      ])

      const countQuery = `
        SELECT COUNT(*) AS total
        FROM \`${ERP_NEXT_DB_TABLE_NAME.EMPLOYEE}\` e
        LEFT JOIN \`${ERP_NEXT_DB_TABLE_NAME.SITE_EMPLOYEE_MAAPING}\` sem
          ON sem.employee = e.name AND sem.custom_active = 0
        LEFT JOIN \`${ERP_NEXT_DB_TABLE_NAME.SITES}\` s
          ON sem.site = s.name
        LEFT JOIN \`${ERP_NEXT_DB_TABLE_NAME.EQUIPMENTS}\` eq
          ON sem.equipment = eq.name
        ${whereClause}
      `

      const employeeCountQuery = `
        SELECT COUNT(*) AS total
        FROM \`${ERP_NEXT_DB_TABLE_NAME.EMPLOYEE}\`
      `

      const [countResult, employeeCountResult] = await Promise.all([
        this.model.executeQuery(countQuery, params),
        this.model.executeQuery(employeeCountQuery, []),
      ])

      const total = countResult[0]?.total || 0
      const employeeTotal = employeeCountResult[0]?.total || 0

      return {
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
          count: rows.length,
        },
        employeeTotal,
        data: rows,
      }
    } catch (error) {
      throw error
    }
  }

  async getMappingByEmployeeAndSite({ query }) {
    try {
      const { employee, site } = query

      if (!employee) {
        throw new Error('Employee is required')
      }

      const conditions = ['sem.employee = ?', 'sem.custom_active = 0']
      const params = [employee]

      if (site) {
        conditions.push('sem.site = ?')
        params.push(site)
      }

      const whereClause = `WHERE ${conditions.join(' AND ')}`

      const mappingQuery = `
        SELECT
          sem.name,
          sem.creation,

          s.name AS site_id,
          s.site_name,
          s.city,
          s.state,
          s.address,
          s.longitude,
          s.latitude,

          e.name AS employee_id,
          e.employee_name,
          e.user_id,
          e.cell_number,
          e.custom_employee_code,
          e.custom_distance_threshold_int,

          eq.name AS equipment_id,
          eq.equipment_name

        FROM \`${ERP_NEXT_DB_TABLE_NAME.SITE_EMPLOYEE_MAAPING}\` sem

        LEFT JOIN \`${ERP_NEXT_DB_TABLE_NAME.SITES}\` s
          ON sem.site = s.name

        LEFT JOIN \`${ERP_NEXT_DB_TABLE_NAME.EMPLOYEE}\` e
          ON sem.employee = e.name

        LEFT JOIN \`${ERP_NEXT_DB_TABLE_NAME.EQUIPMENTS}\` eq
          ON sem.equipment = eq.name

        ${whereClause}

        ORDER BY sem.creation DESC
      `

      const result = await this.model.executeQuery(mappingQuery, params)

      return {
        success: true,
        data: result,
      }
    } catch (error) {
      throw error
    }
  }

  async getLatestEmployeeAssignment({ query }) {
    try {
      const { employee } = query

      if (!employee) {
        throw new Error('Employee is required')
      }

      const latestAssignedQuery = `
        SELECT 
          sem.name,
          sem.creation,
          sem.site,
          sem.employee,
          sem.equipment,
  
          s.name AS site_id,
          s.site_name,
          s.city,
          s.state,
          s.address,
          s.longitude,
          s.latitude,
  
          e.name AS employee_id,
          e.employee_name,
          e.custom_distance_threshold_int,
  
          eq.name AS equipment_id,
          eq.equipment_name
  
        FROM \`${ERP_NEXT_DB_TABLE_NAME.SITE_EMPLOYEE_MAAPING}\` sem
  
        LEFT JOIN \`${ERP_NEXT_DB_TABLE_NAME.SITES}\` s 
          ON sem.site = s.name
  
        LEFT JOIN \`${ERP_NEXT_DB_TABLE_NAME.EMPLOYEE}\` e 
          ON sem.employee = e.name
  
        LEFT JOIN \`${ERP_NEXT_DB_TABLE_NAME.EQUIPMENTS}\` eq 
          ON sem.equipment = eq.name
  
        WHERE sem.employee = ?
        AND sem.custom_active = 0
        ORDER BY sem.creation DESC
        LIMIT 1
      `

      const result = await this.model.executeQuery(latestAssignedQuery, [
        employee,
      ])

      return {
        success: true,
        data: result[0] || null,
      }
    } catch (error) {
      throw error
    }
  }
}

export default SiteService
