import { apiClient, RabbitMQService } from '../../services/index.js'
import ApiError from '../../utils/api-error.js'
import { TaskModel } from '../../models/index.js'

class DoctypeController {
  constructor() {
    this.createDoc = this.createDoc.bind(this)
    this.updateDoc = this.updateDoc.bind(this)
    this.deleteDoc = this.deleteDoc.bind(this)
    this.bulkCreate = this.bulk.bind(this)
  }

  /**
   * Create Document
   */
  async createDoc(req, res) {
    let data = req.body

    if (data.doctype === 'Cash Payments') {
      const result = await apiClient.post('/classify-payment', {
        reason: data.data.purpose,
      })
      const category = result?.data?.expense_category
      data.data.account_head = category
    }

    const response = await apiClient.post('/post-doc', {
      doctype: data.doctype,
      data: data.data,
    })

    return res.status(201).json({
      success: true,
      message: `${data.doctype} created successfully`,
      data: response.data,
    })
  }

  /**
   * Update Document
   */
  async updateDoc(req, res) {
    const data = req.body

    const response = await apiClient.post('/update-doc', {
      doctype: data.doctype,
      doc_id: data.doc_id,
      data: data.data,
    })

    return res.status(200).json({
      success: true,
      message: `${data.doctype} updated successfully`,
      data: response.data,
    })
  }

  /**
   * Bulk Create
   */
  async bulk(req, res) {
    const { operation, payload } = req.body

    const task = await TaskModel.create({ operation, payload })

    await RabbitMQService.publish({ task_id: task._id.toString() })

    return res.status(201).json({
      success: true,
      message: 'Bulk task created successfully',
      data: { task_id: task._id },
    })
  }

  /**
   * Delete Document
   */
  async deleteDoc(req, res) {
    const data = req.body

    try {
      const response = await apiClient.post('/delete-doc', {
        doctype: data.doctype,
        doc_id: data.doc_id,
      })
      return res.status(200).json({
        success: true,
        message: `${data.doctype} deleted successfully`,
        data: response.data,
      })
    } catch (error) {
      throw new ApiError(
        400,
        error?.response?.data?.message ?? 'Error while deleting equipment'
      )
    }
  }
}

export default DoctypeController
