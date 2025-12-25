import mongoose from 'mongoose'

import ENV from '../config/env.js'
import { logger } from '../logger/index.js'
import { ApiError } from '../utils/index.js'
import { NODE_ENV } from '../constants/index.js'
import { removeUnusedMulterImageFilesOnError } from '../utils/helpers.js'

const errorHandler = (err, req, res, next) => {
  let error = err

  if (ENV.NODE_ENV === NODE_ENV.DEVELOPMENT) {
    console.log(error)
  }

  if (!(error instanceof ApiError)) {
    const statusCode =
      error.statusCode || error instanceof mongoose.Error ? 400 : 500

    const message = error.message || 'Something went wrong'
    error = new ApiError(statusCode, message, error?.errors || [], err.stack)
  }

  const response = {
    ...error,
    message: error.message,
    ...(process.env.NODE_ENV === 'development' ? { stack: error.stack } : {}), // Error stack traces should be visible in development for debugging
  }

  logger.error(`${error.message}`)

  removeUnusedMulterImageFilesOnError(req)
  return res.status(error.statusCode).json(response)
}

export default errorHandler
