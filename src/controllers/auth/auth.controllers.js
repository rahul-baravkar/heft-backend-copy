import { ENV } from '../../config/index.js'
import { ApiError, ApiResponse } from '../../utils/index.js'
import { MSG, URLS, UserLoginType } from '../../constants/index.js'

class AuthController {
  constructor(
    userService,
    tokenService,
    hashService,
    notificationService,
    mailgenService,
    uploadService,
    logger
  ) {
    this.userService = userService
    this.tokenService = tokenService
    this.hashService = hashService
    this.notificationService = notificationService
    this.mailgenService = mailgenService
    this.uploadService = uploadService
    this.logger = logger
  }

  verifyTokenOrThrow(token, contextMsg = 'token') {
    const decoded = this.tokenService.verifyToken(token)
    const isExpired = (decoded?.exp || 0) * 1000 < Date.now()

    if (!decoded?.user || isExpired) {
      throw new ApiError(
        400,
        `The ${contextMsg} provided is invalid or expired.`
      )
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

    const existingUser = await this.userService.getUserByEmail(email)
    if (existingUser) {
      throw new ApiError(409, 'User with this email already exists.')
    }

    const token = await this.tokenService.signToken(
      { user: { fullName, email } },
      '10m'
    )

    const link = `${ENV.FRONTEND_URL}${URLS.createPasswordUrl}?token=${token}`
    const { emailHTML, emailText } = this.mailgenService.verificationEmailHTML({
      name: fullName,
      link,
    })

    await this.notificationService.send({
      to: email,
      subject: 'Verify Email and Create Password',
      text: emailText,
      html: emailHTML,
    })

    this.logger.info({
      msg: MSG.AUTH.USER_REGISTERED,
      data: { email, fullName },
    })

    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          { fullName, email },
          'Verification email sent successfully.'
        )
      )
  }

  async verifyEmail(req, res) {
    const { password, token } = req.body
    const userPayload = this.verifyTokenOrThrow(
      token,
      'email verification token'
    )

    const existingUser = await this.userService.getUserByEmail(
      userPayload.email
    )
    if (existingUser.isVerified) {
      throw new ApiError(409, 'User is already verified.')
    }

    const hashedPassword = await this.hashService.hashData(password)

    const updatedUser = await this.userService.updateUser(existingUser._id, {
      password: hashedPassword,
      isVerified: true,
    })

    const accessToken = await this.tokenService.signToken({
      user: {
        _id: updatedUser._id,
        email: updatedUser.email,
        fullName: updatedUser.fullName,
      },
    })

    this.logger.info({
      msg: MSG.AUTH.USER_VERIFIED,
      data: {
        userId: updatedUser._id,
        fullName: updatedUser.fullName,
        email: updatedUser.email,
      },
    })

    return res
      .status(201)
      .json(
        new ApiResponse(
          201,
          this.buildUserResponse(updatedUser, accessToken),
          'Email verified and password created successfully.'
        )
      )
  }

  async login(req, res) {
    const { email, password } = req.body

    const user = await this.userService.getUserByEmail(email)
    if (!user) throw new ApiError(401, 'User not found.')

    if (!user.isVerified) {
      throw new ApiError(403, 'Please verify your account before logging in.')
    }

    if (user.userLoginType !== UserLoginType.EMAIL_PASSWORD) {
      throw new ApiError(404, 'Please log in using Google.')
    }

    const isMatch = await this.hashService.hashCompare(password, user.password)
    if (!isMatch) throw new ApiError(400, 'Invalid credentials.')

    const accessToken = await this.tokenService.signToken({
      user: { _id: user._id, email: user.email, fullName: user.fullName },
    })

    this.logger.info({
      msg: MSG.AUTH.USER_LOGGED_IN,
      data: { userId: user._id, fullName: user.fullName, email: user.email },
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
    const user = await this.userService.getUserByEmail(email)

    if (!user) throw new ApiError(409, 'User does not exist.')
    if (!user.isVerified) {
      throw new ApiError(403, 'Please verify your account first.')
    }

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

    await this.notificationService.send({
      to: email,
      subject: `Reset Your ${ENV.APP_NAME} Password`,
      text: emailText,
      html: emailHTML,
    })

    this.logger.info({ msg: MSG.AUTH.FORGOT_PASSWORD, data: { email } })

    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          { email: user.email },
          'Reset password link sent successfully.'
        )
      )
  }

  async resetPassword(req, res) {
    const { password, token } = req.body
    const userPayload = this.verifyTokenOrThrow(token, 'reset password token')

    const user = await this.userService.getUserByEmail(userPayload.email)
    if (!user) throw new ApiError(409, 'User not found.')
    if (!user.isVerified) {
      throw new ApiError(403, 'Account not verified.')
    }

    const hashedPassword = await this.hashService.hashData(password)
    await this.userService.updateUser(user._id, { password: hashedPassword })

    const accessToken = await this.tokenService.signToken({
      user: {
        _id: user._id,
        email: user.email,
        fullName: user.fullName,
      },
    })

    this.logger.info({
      msg: MSG.AUTH.RESET_PASSWORD,
      data: { userId: user._id, email: user.email },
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
    const userPayload = this.verifyTokenOrThrow(token, 'auth token')

    const user = await this.userService.getUserByEmail(userPayload.email)
    if (!user) throw new ApiError(409, 'User not found.')
    if (!user.isVerified) {
      throw new ApiError(403, 'Account not verified.')
    }

    this.logger.info({
      msg: MSG.AUTH.SELF,
      data: { userId: user._id, email: user.email },
    })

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
