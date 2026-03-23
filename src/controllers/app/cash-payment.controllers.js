import { ApiResponse } from '../../utils/index.js'

class CashPaymentController {
  constructor(cashPaymentService, logger) {
    this.cashPaymentService = cashPaymentService
    this.logger = logger
  }

  async list(req, res) {
    const { _id: userId } = req.user
    const query = req.query

    this.logger.info({
      msg: 'CASH_PAYMENT_LIST',
      query,
      userId,
    })

    const list = await this.cashPaymentService.list({ query })

    return res
      .status(200)
      .json(
        new ApiResponse(200, list, 'Cash payment list fetched successfully')
      )
  }

  async export(req, res) {
    const { _id: userId } = req.user
    const query = req.query

    this.logger.info({
      msg: 'CASH_PAYMENT_EXPORT',
      userId,
    })

    const data = await this.cashPaymentService.exportList({ query })

    return res
      .status(200)
      .json(
        new ApiResponse(200, data, 'Cash payment export fetched successfully')
      )
  }
}

export default CashPaymentController
