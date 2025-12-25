import { model, Schema } from 'mongoose'
import mongooseAggregatePaginate from 'mongoose-aggregate-paginate-v2'

const subAgentSchema = new Schema(
  {
    name: {
      type: String,
      required: [true, 'Sub agent name is required'],
    },
    prompt: {
      type: String,
      required: [true, 'Sub agent prompt is required'],
    },
  },
  { timestamps: false, versionKey: false }
)

const promptSchema = new Schema(
  {
    name: { type: String, required: [true, 'Name is required'] },
    prompt: { type: String, required: [true, 'Prompt is required'] },
    isActive: { type: Boolean, default: false },
    subAgent: {
      type: [subAgentSchema],
      default: [],
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Creator ID is required'],
    },
  },

  { timestamps: true, versionKey: false }
)

promptSchema.plugin(mongooseAggregatePaginate)
const PromptModel = model('Prompt', promptSchema, 'prompts')

export default PromptModel
