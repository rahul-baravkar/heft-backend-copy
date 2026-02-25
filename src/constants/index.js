import MSG from './msg.js'
import URLS from './urls.js'

export const NODE_ENV = {
  PRODUCTION: 'production',
  DEVELOPMENT: 'development',
}

export const USER_LOGIN_TYPE = {
  GOOGLE: 'GOOGLE',
  GITHUB: 'GITHUB',
  EMAIL_PASSWORD: 'EMAIL_PASSWORD',
}

export const USER_ROLE = {
  ADMIN: 'Admin',
  USER: 'User',
}

export const PRICING_MODEL = {
  FREE: 'Free',
  PREMIUM: 'Premium',
  ENTERPRISE: 'Enterprise',
}

export const ERROR_MESSAGE = {
  NETWORK_ERROR: 'Unable to connect. Please check your internet connection.',
  NETWORK_TIMEOUT: 'Request timed out. Please try again.',
  NO_INTERNET: 'No internet connection available.',

  JWT_EXPIRED: 'Your session has expired. Please log in again.',
  JWT_INVALID: 'The token provided is invalid or expired.',
  UNAUTHORIZED: 'You are not authorized to perform this action.',
  FORBIDDEN: 'Access denied.',

  INTERNAL_SERVER_ERROR:
    'Something went wrong on our end. Please try again later.',
  BAD_REQUEST: 'Invalid request. Please check your input.',
  NOT_FOUND: 'Resource not found.',
  CONFLICT: 'This resource already exists.',

  VALIDATION_ERROR: 'Please check your input and try again.',
  INVALID_EMAIL: 'Please enter a valid email address.',
  INVALID_PASSWORD: 'Password must be at least 8 characters.',
  INVALID_CREDENTIALS: 'Invalid credentials.',

  FILE_TOO_LARGE: 'File size exceeds the maximum limit.',
  INVALID_FILE_TYPE: 'File type is not supported.',
  UPLOAD_FAILED: 'Failed to upload file. Please try again.',

  OPERATION_FAILED: 'Operation failed. Please try again.',
  DUPLICATE_ENTRY: 'This entry already exists.',
  INSUFFICIENT_PERMISSIONS:
    'You do not have permission to perform this action.',

  DEFAULT: 'An unexpected error occurred. Please try again.',
  LOGIN_WITH_GOOGLE: 'Please log in using Google.',
}

export const AvailableUserRoles = Object.values(USER_ROLE)
export const AvailablePricingModels = Object.values(PRICING_MODEL)
export const AvailableUserLoginTypes = Object.values(USER_LOGIN_TYPE)

export { MSG, URLS }
