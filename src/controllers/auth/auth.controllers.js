import { ENV } from '../../config/index.js'
import { ApiError, ApiResponse } from '../../utils/index.js'
import {
  ERROR_MESSAGE,
  MSG,
  NODE_ENV,
  URLS,
  USER_LOGIN_TYPE,
} from '../../constants/index.js'

class AuthController {
  constructor(
    userService,
    tokenService,
    hashService,
    notificationService,
    mailgenService,
    logger
  ) {
    this.userService = userService
    this.tokenService = tokenService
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
        email: user.email,
        fullName: user.fullName,
        avatar: user.avatar,
        role: user.role,
        pricingModel: user.pricingModel,
      },
      token,
    }
  }

  async register(req, res) {
    const { email, fullName } = req.body
    this.logger.info({
      msg: MSG.AUTH.USER_RESISTER,
      data: { email, fullName },
    })

    const existingUser = await this.userService.findByEmail(email)
    if (existingUser) throw new ApiError(409, ERROR_MESSAGE.CONFLICT)

    const token = await this.tokenService.signToken(
      { user: { fullName, email } },
      '10m'
    )

    const link = `${ENV.FRONTEND_URL}${URLS.createPasswordUrl}?token=${token}`
    const { emailHTML, emailText } = this.mailgenService.verificationEmailHTML({
      name: fullName,
      link,
    })

    if (ENV.NODE_ENV === NODE_ENV.PRODUCTION) {
      await this.notificationService.send({
        to: email,
        subject: 'Verify Email and Create Password',
        text: emailText,
        html: emailHTML,
      })
    }

    return res.status(200).json(
      new ApiResponse(
        200,
        {
          fullName,
          email,
          ...(ENV.NODE_ENV === NODE_ENV.DEVELOPMENT && { link }),
        },
        'Verification email sent successfully.'
      )
    )
  }

  async verifyEmail(req, res) {
    const { password, token } = req.body
    this.logger.info({ msg: MSG.AUTH.USER_EMAIL_VERIFY })

    const decodedUser = this.verifyTokenOrThrow(
      token,
      'email verification token'
    )

    const existingUser = await this.userService.findByEmail(decodedUser.email)
    if (existingUser) throw new ApiError(409, ERROR_MESSAGE.CONFLICT)

    const hashedPwd = await this.hashService.hashData(password)

    const user = await this.userService.create({
      email: decodedUser.email,
      fullName: decodedUser.fullName,
      password: hashedPwd,
      isVerified: true,
      userLoginType: USER_LOGIN_TYPE.EMAIL_PASSWORD,
    })

    const accessToken = await this.tokenService.signToken({
      user: {
        _id: user._id,
        email: user.email,
        fullName: user.fullName,
      },
    })

    return res
      .status(201)
      .json(
        new ApiResponse(
          201,
          this.buildUserResponse(user, accessToken),
          'Your email has been successfully verified, and your password has been created.'
        )
      )
  }

  async login(req, res) {
    const { email, password } = req.body

    this.logger.info({
      msg: MSG.AUTH.USER_LOGIN,
      data: { email },
    })

    const user = await this.userService.findByEmail(email)
    if (!user) throw new ApiError(404, ERROR_MESSAGE.NOT_FOUND)

    if (user.userLoginType !== USER_LOGIN_TYPE.EMAIL_PASSWORD)
      throw new ApiError(404, ERROR_MESSAGE.LOGIN_WITH_GOOGLE)

    const isMatch = await this.hashService.hashCompare(password, user.password)
    if (!isMatch) throw new ApiError(400, ERROR_MESSAGE.INVALID_CREDENTIALS)

    const accessToken = await this.tokenService.signToken({
      user: { _id: user._id, email: user.email, fullName: user.fullName },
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
}

export default AuthController
