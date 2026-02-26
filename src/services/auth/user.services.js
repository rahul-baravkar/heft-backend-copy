class UserService {
  constructor(model) {
    this.model = model
  }

  async findById(id) {
    return await this.model.findById(id)
  }

  async findByEmail(email) {
    return await this.model.findOne({ email })
  }

  async findOne(filter) {
    return await this.model.findOne(filter)
  }

  async create(data) {
    return await this.model.create(data)
  }

  async updateById(id, data) {
    return await this.model.findByIdAndUpdate(id, data, { new: true })
  }

  async findAll() {
    return await this.model.find().sort({ createdAt: -1 })
  }
}
export default UserService
