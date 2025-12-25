class MessageServices {
  constructor(messageModel) {
    this.model = messageModel
  }

  async create(data) {
    return await this.model.create(data)
  }

  async list(query) {
    const pipeline = [
      { $match: { phoneNumber: query.phoneNumber } },
      { $sort: { createdAt: -1 } },
      { $limit: 10 },
      { $project: { role: 1, content: 1 } },
    ]
    const messages = await this.model.aggregate(pipeline)
    return messages
  }

  async update(id, data) {}

  async delete(id) {}

  async get(id) {}
}

export default MessageServices
