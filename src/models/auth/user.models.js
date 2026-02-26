import { model, Schema } from 'mongoose'

import { AvailableUserRoles, USER_ROLE } from '../../constants/index.js'

const userShecma = new Schema(
  {
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      trim: true,
    },
    phoneNumber: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
      unique: true,
    },
    employeeId: {
      type: String,
      unique: true,
      required: [true, 'Employee ID is required'],
    },
    imeiCode: { type: String, required: [true, 'IMEI code is required'] },
    role: {
      type: String,
      enum: { values: AvailableUserRoles, message: 'Invalid user role' },
      default: USER_ROLE.USER,
    },
    password: { type: String, default: null },
    locationThreshold: { type: String, default: 0 },
    isVerified: { type: Boolean, default: false },
  },

  { timestamps: true, versionKey: false }
)

const UserModel = model('User', userShecma, 'users')

export default UserModel
