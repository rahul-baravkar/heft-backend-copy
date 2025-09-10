class UserService {
  constructor(userModel) {
    this.userModel = userModel
  }

  async getById(id) {
    return await this.userModel.findById(id)
  }

  async getByEmail(email) {
    return await this.userModel.findOne({ email })
  }

  async create(data) {
    return await this.userModel.create(data)
  }

  async update(id, data) {
    return await this.userModel.findByIdAndUpdate(id, data, { new: true })
  }

  async all() {
    return await this.userModel.find().sort({ createdAt: -1 })
  }
}

export default UserService
