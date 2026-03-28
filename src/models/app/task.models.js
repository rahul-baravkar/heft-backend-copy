import { model, Schema } from 'mongoose'

const taskSchema = new Schema(
  {
    operation: {
      type: String,
      required: [true, 'Operation is required'],
      trim: true,
    },
    payload: {
      type: [Schema.Types.Mixed],
      default: [],
    },
    errors: {
      type: [Schema.Types.Mixed],
      default: [],
    },
    results: {
      type: [Schema.Types.Mixed],
      default: [],
    },
  },

  { timestamps: true, versionKey: false }
)

const TaskModel = model('Task', taskSchema, 'tasks')

export default TaskModel
