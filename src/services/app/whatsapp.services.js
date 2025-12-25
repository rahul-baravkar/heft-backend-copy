import axios from 'axios'
import ENV from '../../config/env.js'

class WhatsAppService {
  constructor() {
    this.mlBaseURL = ENV.ML_BACKEND_URL
    this.appToken = ENV.GUPSHUP_ACCESS_TOKEN
    this.appId = ENV.GUPSHUP_PARTNER_APP_ID
    this.gupshupBaseURL = ENV.GUPSHUP_BASE_URL

    if (!this.appToken) {
      throw new Error('Missing GUPSHUP_ACCESS_TOKEN in environment variables')
    }

    if (!this.appId) {
      throw new Error('Missing GUPSHUP_APP_ID in environment variables')
    }
  }

  getHeaders() {
    return { Authorization: this.appToken, 'Content-Type': 'application/json' }
  }

  async sendTextMessage({ to, msg }) {
    const url = `${this.gupshupBaseURL}/partner/app/${this.appId}/v3/message`
    const payload = {
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to: to,
      type: 'template',
      template: {
        name: 'welcome_message',
        language: { code: 'en' },
        components: [
          { type: 'body', parameters: [{ type: 'text', text: msg }] },
        ],
      },
    }
    const response = await axios.post(url, payload, {
      headers: this.getHeaders(),
    })
    return response.data
  }

  async createTemplate({ template }) {
    const url = `${this.gupshupBaseURL}/partner/app/${this.appId}/templates`
    const payload = new URLSearchParams(template)
    const response = await axios.post(url, payload, {
      headers: {
        token: this.appToken,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    })
    return response.data
  }

  async getTemplates() {
    const url = `${this.gupshupBaseURL}/partner/app/${this.appId}/templates`
    const response = await axios.get(url, { headers: { token: this.appToken } })
    return response?.data?.templates || []
  }

  async getResponse({ messages }) {
    const url = `${this.mlBaseURL}/get-chat-response`
    const payload = {
      messages,
      stream: false,
      supervisor_prompt:
        "Route to joke first\n\n*Output Format*\n- Your Response must be json object of following format\n{\n    '''next''': One of the '''profiling''' and '''scoping'''\n}\n",
      subagent_prompts: [
        { name: 'profiling', prompt: 'Ask about background' },
        { name: 'scoping', prompt: 'Dig into problems' },
        { name: 'joke', prompt: 'create a joke' },
      ],
    }
    const response = await axios.post(url, payload, {
      headers: { 'Content-Type': 'application/json' },
    })
    return response.data
  }
}

export default WhatsAppService
