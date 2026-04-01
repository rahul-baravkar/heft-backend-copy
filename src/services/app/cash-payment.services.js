import { ERP_NEXT_DB_TABLE_NAME } from '../../constants/index.js'

class CashPaymentService {
  constructor(model) {
    this.model = model
  }

  async list({ query }) {
    try {
      let {
        page = 1,
        limit = 10,
        site,
        employee,
        equipment,
        date_from,
        date_to,
        raisedAmountMin,
        raisedAmountMax,
        accountHead,
        status,
      } = query

      page = Number(page)
      limit = Number(limit)

      const offset = (page - 1) * limit

      const conditions = []
      const params = []

      if (site) {
        conditions.push('cp.site = ?')
        params.push(site)
      }

      if (employee) {
        conditions.push('cp.employee = ?')
        params.push(employee)
      }

      if (equipment) {
        conditions.push('cp.equipment = ?')
        params.push(equipment)
      }

      if (raisedAmountMin !== undefined && raisedAmountMin !== '') {
        conditions.push('cp.raised_amount >= ?')
        params.push(Number(raisedAmountMin))
      }

      if (raisedAmountMax !== undefined && raisedAmountMax !== '') {
        conditions.push('cp.raised_amount <= ?')
        params.push(Number(raisedAmountMax))
      }

      if (status) {
        conditions.push('cp.status = ?')
        params.push(status)
      }

      if (accountHead) {
        conditions.push('cp.account_head = ?')
        params.push(accountHead)
      }

      if (date_from) {
        conditions.push('cp.raised_date >= ?')
        params.push(date_from)
      }

      if (date_to) {
        conditions.push('cp.raised_date <= ?')
        params.push(date_to)
      }

      const whereClause = conditions.length
        ? `WHERE ${conditions.join(' AND ')}`
        : ''

      const dataQuery = `
        SELECT
          cp.name,
          cp.creation,
          cp.modified,
          cp.docstatus,
          cp.raised_date,
          cp.purpose,
          cp.account_head,
          cp.approval_date,
          cp.approval_type,
          cp.raised_amount,
          cp.approved_amount,
          cp.status,
          cp.first_approval,
          cp.second_approval,
          cp.mode,

          s.name AS site_id,
          s.site_name,
          s.city,
          s.state,

          e.name AS employee_id,
          e.employee_name,
          e.pan_number,
          e.custom_aadhaar_number,
          e.bank_name,
          e.bank_ac_no,
          e.ifsc_code,

          eq.name AS equipment_id,
          eq.equipment_name

        FROM \`${ERP_NEXT_DB_TABLE_NAME.CASH_PAYMENTS}\` cp

        LEFT JOIN \`${ERP_NEXT_DB_TABLE_NAME.SITES}\` s
          ON cp.site = s.name

        LEFT JOIN \`${ERP_NEXT_DB_TABLE_NAME.EMPLOYEE}\` e
          ON cp.employee = e.name

        LEFT JOIN \`${ERP_NEXT_DB_TABLE_NAME.EQUIPMENTS}\` eq
          ON cp.equipment = eq.name

        ${whereClause}

        ORDER BY cp.creation DESC
        LIMIT ? OFFSET ?
      `

      const rows = await this.model.executeQuery(dataQuery, [
        ...params,
        limit,
        offset,
      ])

      const countQuery = `
        SELECT COUNT(*) AS total
        FROM \`${ERP_NEXT_DB_TABLE_NAME.CASH_PAYMENTS}\` cp
        LEFT JOIN \`${ERP_NEXT_DB_TABLE_NAME.SITES}\` s ON cp.site = s.name
        LEFT JOIN \`${ERP_NEXT_DB_TABLE_NAME.EMPLOYEE}\` e ON cp.employee = e.name
        LEFT JOIN \`${ERP_NEXT_DB_TABLE_NAME.EQUIPMENTS}\` eq ON cp.equipment = eq.name
        ${whereClause}
      `

      const countResult = await this.model.executeQuery(countQuery, params)

      const total = countResult[0]?.total || 0

      const data = rows.map((row) => ({
        payment: {
          name: row.name,
          creation: row.creation,
          modified: row.modified,
          docstatus: row.docstatus,
          raised_date: row.raised_date,
          purpose: row.purpose,
          account_head: row.account_head,
          approval_date: row.approval_date,
          approval_type: row.approval_type,
          raised_amount: row.raised_amount,
          approved_amount: row.approved_amount,
          status: row.status,
          first_approval: row.first_approval,
          second_approval: row.second_approval,
          mode: row.mode,
        },
        site: {
          id: row.site_id,
          site_name: row.site_name,
          city: row.city,
          state: row.state,
        },
        employee: {
          id: row.employee_id,
          employee_name: row.employee_name,
          panNumber: row.pan_number,
          aadhaarNumber: row.custom_aadhaar_number,
          bankName: row.bank_name,
          acNumber: row.bank_ac_no,
          ifscCode: row.ifsc_code,
        },
        equipment: {
          id: row.equipment_id,
          equipment_name: row.equipment_name,
        },
      }))

      return {
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
          count: rows.length,
        },
        data,
      }
    } catch (error) {
      throw error
    }
  }

  async exportList({ query }) {
    try {
      let {
        site,
        employee,
        equipment,
        date_from,
        date_to,
        raisedAmountMin,
        raisedAmountMax,
        accountHead,
        status,
      } = query

      const conditions = []
      const params = []

      if (site) {
        conditions.push('cp.site = ?')
        params.push(site)
      }

      if (employee) {
        conditions.push('cp.employee = ?')
        params.push(employee)
      }

      if (equipment) {
        conditions.push('cp.equipment = ?')
        params.push(equipment)
      }

      if (raisedAmountMin !== undefined && raisedAmountMin !== '') {
        conditions.push('cp.raised_amount >= ?')
        params.push(Number(raisedAmountMin))
      }

      if (raisedAmountMax !== undefined && raisedAmountMax !== '') {
        conditions.push('cp.raised_amount <= ?')
        params.push(Number(raisedAmountMax))
      }

      if (status) {
        conditions.push('cp.status = ?')
        params.push(status)
      }

      if (accountHead) {
        conditions.push('cp.account_head = ?')
        params.push(accountHead)
      }

      if (date_from) {
        conditions.push('cp.raised_date >= ?')
        params.push(date_from)
      }

      if (date_to) {
        conditions.push('cp.raised_date <= ?')
        params.push(date_to)
      }

      const whereClause = conditions.length
        ? `WHERE ${conditions.join(' AND ')}`
        : ''

      const dataQuery = `
      SELECT
        cp.name,
        cp.docstatus,
        cp.raised_date,
        cp.purpose,
        cp.approval_type,
        cp.raised_amount,
        cp.approved_amount,
        cp.status,
        cp.first_approval,
        cp.second_approval,

        s.site_name,
        e.employee_name,
        eq.equipment_name

      FROM \`${ERP_NEXT_DB_TABLE_NAME.CASH_PAYMENTS}\` cp

      LEFT JOIN \`${ERP_NEXT_DB_TABLE_NAME.SITES}\` s
        ON cp.site = s.name

      LEFT JOIN \`${ERP_NEXT_DB_TABLE_NAME.EMPLOYEE}\` e
        ON cp.employee = e.name

      LEFT JOIN \`${ERP_NEXT_DB_TABLE_NAME.EQUIPMENTS}\` eq
        ON cp.equipment = eq.name

      ${whereClause}

      ORDER BY cp.creation DESC
    `

      const rows = (await this.model.executeQuery(dataQuery, params)) || []

      return rows.map((row) => ({
        payment: {
          name: row.name,
          docstatus: row.docstatus,
          raised_date: row.raised_date,
          purpose: row.purpose,
          approval_type: row.approval_type,
          raised_amount: row.raised_amount,
          approved_amount: row.approved_amount,
          status: row.status,
          first_approval: row.first_approval,
          second_approval: row.second_approval,
        },
        site: {
          site_name: row.site_name,
        },
        employee: {
          employee_name: row.employee_name,
        },
        equipment: {
          equipment_name: row.equipment_name,
        },
      }))
    } catch (error) {
      throw error
    }
  }
}

export default CashPaymentService
