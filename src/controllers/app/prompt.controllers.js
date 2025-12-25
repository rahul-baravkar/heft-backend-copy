import { MSG } from '../../constants/index.js'
import { ApiResponse } from '../../utils/index.js'

class PromptController {
  constructor(promptService, logger) {
    this.promptService = promptService
    this.logger = logger
  }

  async create(req, res) {
    const { _id: userId } = req.user
    const data = req.body

    this.logger.info({ msg: MSG.PROMPT.CREATE, data, userId })

    const prompt = await this.promptService.create({
      ...data,
      createdBy: userId,
    })
    return res
      .status(201)
      .json(new ApiResponse(201, prompt, 'Prompt created successfully'))
  }

  async update(req, res) {
    const { _id: userId } = req.user
    const { promptId } = req.params
    const data = req.body

    this.logger.info({ msg: MSG.PROMPT.UPDATE, data, userId, promptId })

    const prompt = await this.promptService.update(promptId, data)
    return res
      .status(200)
      .json(new ApiResponse(200, prompt, 'Prompt updated successfully'))
  }

  async get(req, res) {
    const { _id: userId } = req.user
    const { promptId } = req.params

    this.logger.info({ msg: MSG.PROMPT.GET, userId, promptId })

    const prompt = await this.promptService.get(promptId)
    return res
      .status(200)
      .json(new ApiResponse(200, prompt, 'Prompt fetched successfully'))
  }

  async delete(req, res) {
    const { _id: userId } = req.user
    const { promptId } = req.params

    this.logger.info({ msg: MSG.PROMPT.DELETE, userId, promptId })

    await this.promptService.delete(promptId)
    return res
      .status(200)
      .json(new ApiResponse(200, { promptId }, 'Prompt deleted successfully'))
  }

  async list(req, res) {
    const { _id: userId } = req.user
    const query = req.query

    this.logger.info({ msg: MSG.PROMPT.LIST, query, userId })

    const prompts = await this.promptService.list(query)
    return res
      .status(200)
      .json(new ApiResponse(200, prompts, 'Prompts fetched successfully'))
  }
}

export default PromptController
