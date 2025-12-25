class PromptService {
  constructor(promptModel) {
    this.model = promptModel
  }

  async create(data) {
    return await this.model.create(data)
  }

  async list(query) {
    const pipeline = [{ $sort: { createdAt: -1 } }]
    const prompts = await this.model.aggregate(pipeline)
    return prompts
  }

  async update(id, data) {
    return await this.model.findByIdAndUpdate(id, data, { new: true })
  }

  async delete(id) {
    return await this.model.deleteOne({ _id: id })
  }

  async get(id) {
    return await this.model.findById(id)
  }
}

export default PromptService
