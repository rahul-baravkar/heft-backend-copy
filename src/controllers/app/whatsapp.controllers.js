class WhatsAppController {
  constructor(whatsappService, messageService, logger) {
    this.whatsappService = whatsappService
    this.messageService = messageService
    this.logger = logger
  }

  async sendMessage(req, res) {
    const { message, phoneNumber } = req.body
    const result = await this.whatsappService.sendTextMessage({
      to: phoneNumber,
      msg: message,
    })
    return res.json({ success: true, data: result })
  }

  async createTemplate(req, res) {
    const template = req.body
    const result = await this.whatsappService.createTemplate({ template })
    return res.json({ success: true, data: result })
  }

  async getTemplates(req, res) {
    const templates = await this.whatsappService.getTemplates()
    return res.status(200).json({ templates })
  }

  async webhook(req, res) {
    const event = req.body
    const text = event.payload.payload.text
    const to = event.payload.destination
    const userMessage = {
      role: 'user',
      content: text,
      phoneNumber: to,
    }

    const messages = await this.messageService.list({ phoneNumber: to })
    const chats = [userMessage, ...messages].reverse()
    const reply = await this.whatsappService.getResponse({
      messages: chats,
    })
    await this.whatsappService.sendTextMessage({ to, msg: reply.output })

    const aiMessage = {
      role: 'assistant',
      content: reply.output,
      phoneNumber: to,
    }
    await this.messageService.create(userMessage)
    await this.messageService.create(aiMessage)
    res.status(200).json({ status: 'received' })
  }
}

export default WhatsAppController
