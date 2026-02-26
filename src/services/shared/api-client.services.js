import axios from 'axios'
import ENV from '../../config/env.js'

class ApiClientService {
  constructor() {
    this.client = axios.create({
      baseURL: ENV.ML_BACKEND_URL,
      headers: {
        'Content-Type': 'application/json',
      },
      timeout: 10000,
    })
  }

  async post(url, data) {
    return this.client.post(url, data)
  }
}

const apiClient = new ApiClientService()

export default apiClient
