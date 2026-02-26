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
        ? `WHERE ${conditions.join(' AND ')}`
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
}

export default SiteService
