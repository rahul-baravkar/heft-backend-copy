import { body } from 'express-validator'

const emailField = body('email')
  .trim()
  .notEmpty()
  .withMessage('Email is required')
  .isEmail()
  .withMessage('Email is invalid')

const passwordField = body('password')
  .trim()
  .notEmpty()
  .withMessage('Password is required')
  .isLength({ min: 6 })
  .withMessage('Password must be at least 6 characters long')

const confirmPasswordField = body('confirmPassword')
  .trim()
  .notEmpty()
  .withMessage('Confirm password is required')
  .custom((value, { req }) => value === req.body.password)
  .withMessage('Passwords do not match')

const tokenField = body('token')
  .trim()
  .notEmpty()
  .withMessage('Token is required')

const nameField = body('name')
  .trim()
  .notEmpty()
  .withMessage('Name is required')
  .isLength({ min: 3 })
  .withMessage('Name must be at least 3 characters long')

const registerValidator = [emailField, nameField]

const passwordValidator = [passwordField, confirmPasswordField, tokenField]

const loginValidator = [emailField, passwordField]

const emailValidator = [emailField]

const tokenValidator = [tokenField]

export {
  registerValidator,
  passwordValidator,
  loginValidator,
  emailValidator,
  tokenValidator,
}
