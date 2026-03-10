import { model, Schema } from 'mongoose'
import mongooseAggregatePaginate from 'mongoose-aggregate-paginate-v2'

const userRequestShecma = new Schema(
  {
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
    },
    email: {
      type: String,
      default: null,
      trim: true,
    },
    phoneNumber: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
    },
    gender: {
      type: String,
      required: [true, 'Gender is required'],
    },
    dateOfJoining: {
      type: String,
      required: [true, 'Date of joining is required'],
    },
    dateOfBirth: {
      type: String,
      required: [true, 'Date of birth is required'],
    },
    employeeCode: {
      type: String,
      default: null,
    },
    password: { type: String, default: null },
  },

  { timestamps: true, versionKey: false }
)

userRequestShecma.plugin(mongooseAggregatePaginate)
const UserRequestModel = model(
  'UserRequest',
  userRequestShecma,
  'user_requests'
)

export default UserRequestModel
