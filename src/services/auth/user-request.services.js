class UserRequestService {
  constructor(model) {
    this.model = model
  }

  async findById(id) {
    return await this.model.findById(id)
  }

  async findOne(filter) {
    return await this.model.findOne(filter)
  }

  async create(data) {
    return await this.model.create(data)
  }

  async deleteById(id) {
    return await this.model.deleteOne({ _id: id })
  }

  async updateById(id, data) {
    return await this.model.findByIdAndUpdate(id, data, { new: true })
  }

  async findAll() {
    return await this.model.find().sort({ createdAt: -1 })
  }

  async getDocCount() {
    return await this.model.countDocuments()
  }

  async list(query) {
    const { page = 1, limit = 10, search } = query
    const pipeline = []
    if (search) {
      pipeline.push({
        $match: {
          $or: [
            { fullName: { $regex: search, $options: 'i' } },
            { phoneNumber: { $regex: search, $options: 'i' } },
          ],
        },
      })
    }
    pipeline.push({ $sort: { createdAt: -1 } })
    pipeline.push({
      $project: {
        fullName: 1,
        createdAt: 1,
        phoneNumber: 1,
        email: 1,
        gender: 1,
        dateOfJoining: 1,
        dateOfBirth: 1,
        employeeCode: 1,
        password: 1,
      },
    })
    return await this.model.aggregatePaginate(this.model.aggregate(pipeline), {
      page: parseInt(page),
      limit: parseInt(limit),
      customLabels: {
        docs: 'users',
        totalDocs: 'total',
        totalPages: 'totalPages',
        hasNextPage: 'hasNextPage',
        hasPrevPage: 'hasPrevPage',
      },
    })
  }
}
export default UserRequestService
