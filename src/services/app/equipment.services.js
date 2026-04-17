import { ERP_NEXT_DB_TABLE_NAME } from '../../constants/index.js'

class EquipmentService {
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
        conditions.push('(equipment_name LIKE ?)')
        params.push(`%${search}%`)

        conditions.push('(name LIKE ?)')
        params.push(`%${search}%`)
      }

      const whereClause = conditions.length
        ? `WHERE ${conditions.join(' OR ')}`
        : ''

      const dataQuery = `
        SELECT name, creation, owner, equipment_name, capacity
        FROM \`${ERP_NEXT_DB_TABLE_NAME.EQUIPMENTS}\`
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
        FROM \`${ERP_NEXT_DB_TABLE_NAME.EQUIPMENTS}\`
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
  
  async analytics() {
    try {
      const query = `
        SELECT
          COUNT(*) AS total_equipment,
          SUM(capacity) AS total_capacity
        FROM \`${ERP_NEXT_DB_TABLE_NAME.EQUIPMENTS}\`
      `

      const result = await this.model.executeQuery(query)

      return {
        totalEquipment: result[0]?.total_equipment || 0,
        totalCapacity: result[0]?.total_capacity || 0,
      }
    } catch (error) {
      throw error
    }
  }
}

export default EquipmentService
