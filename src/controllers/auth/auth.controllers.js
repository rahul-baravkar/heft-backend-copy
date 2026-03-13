import { ENV } from '../../config/index.js'
import { ApiError, ApiResponse } from '../../utils/index.js'
import {
  ERROR_MESSAGE,
  MSG,
  NODE_ENV,
  URLS,
  USER_ROLE,
} from '../../constants/index.js'
import { apiClient } from '../../services/index.js'

class AuthController {
  constructor(
    userService,
    userRequestService,
    tokenService,
    hashService,
    notificationService,
    mailgenService,
    logger
  ) {
    this.userService = userService
    this.tokenService = tokenService
    this.userRequestService = userRequestService
    this.hashService = hashService
    this.notificationService = notificationService
    this.mailgenService = mailgenService
    this.logger = logger
  }

  verifyTokenOrThrow(token, ctx = 'token') {
    const decoded = this.tokenService.verifyToken(token)
    const isExpired = (decoded?.exp || 0) * 1000 < Date.now()

    if (!decoded?.user || isExpired) {
      throw new ApiError(400, `The ${ctx} provided is invalid or expired.`)
    }

    return decoded.user
  }

  buildUserResponse(user, token) {
    return {
      user: {
        _id: user._id,
        role: user.role,
        email: user.email,
        fullName: user.fullName,
        imeiCode: user.imeiCode,
        employeeId: user.employeeId,
        phoneNumber: user.phoneNumber,
        passChangeCount: user.passChangeCount,
      },
      token,
    }
  }

  async create(req, res) {
    const { _id: userId, email } = req.user
    const userData = req.body

    this.logger.info({
      msg: 'User create attempt',
      data: JSON.stringify(userData),
      userId,
      email,
    })

    const existingUser = await this.userService.findOne({
      employeeId: userData.employeeId,
    })
    if (existingUser)
      throw new ApiError(409, 'This user with employee ID already exist.')

    const hashPassword = await this.hashService.hashData(userData.password)
    const user = await this.userService.create({
      ...userData,
      password: hashPassword,
    })

    const token = await this.tokenService.signToken({ user: { _id: user._id } })

    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          this.buildUserResponse(user, token),
          'User created successfully.'
        )
      )
  }

  async update(req, res) {
    const { email } = req.user
    const userData = req.body
    const { userId } = req.params

    this.logger.info({
      msg: 'User update attempt',
      data: JSON.stringify(userData),
      updatedBy: email,
      userId,
    })

    const user = await this.userService.updateById(userId, userData)
    if (!user) throw new ApiError(404, 'User not found')

    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          this.buildUserResponse(user, null),
          'User updated successfully.'
        )
      )
  }

  async login(req, res) {
    const { phoneNumber, password, imeiCode, isMobile } = req.body

    this.logger.info({
      msg: MSG.AUTH.USER_LOGIN,
      data: { phoneNumber, imeiCode, isMobile },
    })

    const user = await this.userService.findOne({ phoneNumber })
    if (!user) throw new ApiError(404, 'User not found')

    const isMatch = await this.hashService.hashCompare(password, user.password)
    if (!isMatch) throw new ApiError(400, ERROR_MESSAGE.INVALID_CREDENTIALS)

    if (isMobile) {
      if (!imeiCode) {
        throw new ApiError(400, 'IMEI code not found for mobile device')
      }

      const existingImei = user.imeiCode

      if (!existingImei) {
        await this.userService.updateById(user._id, { imeiCode })
        user.imeiCode = imeiCode
      }

      if (user.imeiCode !== imeiCode) {
        throw new ApiError(400, 'IMEI code not matched. Please check.')
      }
    } else {
      if (user.role !== USER_ROLE.ADMIN)
        throw new ApiError(403, 'Access to this app is not available for you.')
    }

    const accessToken = await this.tokenService.signToken({
      user: { _id: user._id },
    })

    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          this.buildUserResponse(user, accessToken),
          'User logged in successfully.'
        )
      )
  }

  async forgotPassword(req, res) {
    const { email } = req.body
    this.logger.info({ msg: MSG.AUTH.FORGOT_PASSWORD, data: { email } })

    const user = await this.userService.findByEmail(email)
    if (!user) throw new ApiError(404, ERROR_MESSAGE.NOT_FOUND)

    const token = await this.tokenService.signToken(
      {
        user: {
          email: user.email,
          fullName: user.fullName,
          _id: user._id,
        },
      },
      '2 days'
    )

    const link = `${ENV.FRONTEND_URL}${URLS.resetPasswordUrl}?token=${token}`
    const { emailHTML, emailText } = this.mailgenService.resetPasswordEmailHTML(
      {
        name: user.fullName,
        link,
      }
    )

    if (ENV.NODE_ENV === NODE_ENV.PRODUCTION) {
      await this.notificationService.send({
        to: email,
        subject: `Reset Your ${ENV.APP_NAME} Password`,
        text: emailText,
        html: emailHTML,
      })
    }

    return res.status(200).json(
      new ApiResponse(
        200,
        {
          email: user.email,
          ...(ENV.NODE_ENV === 'development' && { link }),
        },
        'Reset password link sent successfully.'
      )
    )
  }

  async resetPassword(req, res) {
    const { password, token } = req.body
    this.logger.info({ msg: MSG.AUTH.RESET_PASSWORD })

    const payload = this.verifyTokenOrThrow(token, 'reset password token')

    const user = await this.userService.findByEmail(payload.email)
    if (!user) throw new ApiError(409, 'User not found.')

    const hashedPwd = await this.hashService.hashData(password)
    await this.userService.updateById(user._id, { password: hashedPwd })

    const accessToken = await this.tokenService.signToken({
      user: {
        _id: user._id,
        email: user.email,
        fullName: user.fullName,
      },
    })

    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          this.buildUserResponse(user, accessToken),
          'Password reset successfully.'
        )
      )
  }

  async changePassword(req, res) {
    const { _id: userId } = req.user
    const { password } = req.body
    this.logger.info({ msg: MSG.AUTH.CHANGE_PASSWORD, userId })

    const user = await this.userService.findById(userId)
    if (!user) throw new ApiError(409, 'User not found.')

    const hashedPwd = await this.hashService.hashData(password)
    await this.userService.updateById(user._id, {
      password: hashedPwd,
      passChangeCount: user.passChangeCount + 1,
    })

    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          { userId, passChangeCount: user.passChangeCount + 1 },
          'Password changes successfully.'
        )
      )
  }

  async me(req, res) {
    const { token } = req.body
    this.logger.info({ msg: MSG.AUTH.ME })

    const payload = this.verifyTokenOrThrow(token, 'auth token')

    const user = await this.userService.findByEmail(payload.email)
    if (!user) throw new ApiError(401, ERROR_MESSAGE.JWT_EXPIRED)

    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          this.buildUserResponse(user, token),
          'User details fetched successfully.'
        )
      )
  }

  async bulk(req, res) {
    const { email } = req.user
    const { users } = req.body

    this.logger.info({ msg: 'BULK_UPLOAD', email })

    const result = {
      success: [],
      failure: [],
    }

    if (!Array.isArray(users) || users.length === 0) {
      return res.status(400).json({
        message: 'Users array is required',
      })
    }

    const hashPassword = await this.hashService.hashData('test123')

    for (const user of users) {
      try {
        if (user?.requestId) {
          await this.userRequestService.deleteById(user.requestId)
        }

        const erpUserData = {
          email: user.email,
          first_name: user.firstName,
          last_name: user?.lastName,
          role_profile_name: user?.role,
        }
        const erpUserResponse = await apiClient.post('/post-doc', {
          doctype: 'User',
          data: erpUserData,
        })
        const erpUser = erpUserResponse?.data?.message

        if (!erpUser) {
          result.failure.push({
            email: user?.email,
            error: 'ERP User not created!',
          })
          continue
        }

        const erpEmployeeData = {
          first_name: user.firstName,
          gender: user.gender,
          date_of_joining: user.dateOfJoining,
          date_of_birth: user.dateOfBirth,
          cell_number: user.phoneNumber,
          last_name: user?.lastName,
          user_id: user.email,
          custom_distance_threshold_int: user?.locationThreshold ?? 0,
          custom_employee_code: user?.employeeCode,
        }

        const erpEmployeeResponse = await apiClient.post('/post-doc', {
          doctype: 'Employee',
          data: erpEmployeeData,
        })

        const erpEmployee = erpEmployeeResponse.data?.message

        if (!erpEmployee) {
          result.failure.push({
            email: user.email,
            error: 'ERP Employee not created',
          })
          continue
        }

        const heftUserData = {
          ...user,
          erpUserId: erpUser?.name,
          employeeId: erpEmployee?.name,
          fullName: user.firstName + ' ' + user?.lastName,
          role: USER_ROLE.USER,
          password: user.password ? user.password : hashPassword,
        }
        const heftUser = await this.userService.create(heftUserData)

        if (user.siteId) {
          const siteData = {
            site: user.siteId,
            employee: erpEmployee.name,
            equipment: user.equipmentId,
          }
          await apiClient.post('/post-doc', {
            doctype: 'Site Employee Mapping',
            data: siteData,
          })
        }

        result.success.push({
          email: user.email,
          erpUser,
          erpEmployee,
          heftUser,
        })
      } catch (error) {
        this.logger.error({
          msg: 'BULK_USER_CREATE_FAILED',
          user: user?.email,
          error: error?.response?.data || error.message,
        })

        result.failure.push({
          email: user?.email,
          error: error?.response?.data || error.message,
        })
      }
    }

    return res.status(200).json(result)
  }
}

export default AuthController
