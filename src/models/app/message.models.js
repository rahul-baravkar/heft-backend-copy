import { model, Schema } from 'mongoose'
import mongooseAggregatePaginate from 'mongoose-aggregate-paginate-v2'

const messageSchema = new Schema(
  {
    role: {
      type: String,
      required: [true, 'Role is required'],
    },
    content: {
      type: String,
      default: '',
    },
    phoneNumber: {
      type: String,
      required: [true, 'Phone number is required'],
    },
  },

  { timestamps: true, versionKey: false }
)

messageSchema.plugin(mongooseAggregatePaginate)
const MessageModel = model('Message', messageSchema, 'messages')

export default MessageModel
