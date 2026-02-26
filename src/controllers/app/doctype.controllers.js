import { apiClient } from '../../services/index.js'

class DoctypeController {
  constructor() {
    this.createDoc = this.createDoc.bind(this)
    this.updateDoc = this.updateDoc.bind(this)
    this.deleteDoc = this.deleteDoc.bind(this)
  }

  /**
   * Create Document
   */
  async createDoc(req, res) {
    const data = req.body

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
   * Delete Document
   */
  async deleteDoc(req, res) {
    const data = req.body

    const response = await apiClient.post('/delete-doc', {
      doctype: data.doctype,
      doc_id: data.doc_id,
    })

    return res.status(200).json({
      success: true,
      message: `${data.doctype} deleted successfully`,
      data: response.data,
    })
  }
}

export default DoctypeController
