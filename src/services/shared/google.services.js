import passport from 'passport'
import { Strategy as GoogleStrategy } from 'passport-google-oauth20'

import { ENV } from '../../config/index.js'
import { UserModel } from '../../models/index.js'
import { TokenService } from '../../services/index.js'
import { UserLoginType } from '../../constants/index.js'

const tokenService = new TokenService()

const configureGoogleStrategy = () => {
  passport.use(
    new GoogleStrategy(
      {
        clientID: ENV.GOOGLE_CLIENT_ID,
        clientSecret: ENV.GOOGLE_CLIENT_SECRET,
        callbackURL: `${ENV.BACKEND_URL}/auth/google/callback`,
        scope: ['profile', 'email'],
      },
      async (_, __, profile, done) => {
        try {
          let user = await UserModel.findOne({
            email: profile?.emails[0]?.value,
          })

          if (!user) {
            user = await UserModel.create({
              email: profile?.emails[0]?.value,
              fullName: profile?.displayName,
              avatar: { url: profile?.photos[0]?.value },
              password: null,
              isVerified: true,
              userLoginType: UserLoginType.GOOGLE,
            })
          }

          const accessToken = await tokenService.signToken({
            user: {
              _id: user._id,
              email: user.email,
              fullName: user.fullName,
            },
          })

          return done(null, { ...user.toObject(), accessToken })
        } catch (error) {
          return done(error, null)
        }
      }
    )
  )

  passport.serializeUser((user, done) => {
    done(null, user)
  })

  passport.deserializeUser((user, done) => {
    done(null, user)
  })
}

export default configureGoogleStrategy
