import { ApiError } from '../utils/apiError.js'

export function notFoundHandler(_request, _response, next) {
  next(new ApiError(404, 'Route not found.'))
}

export function errorHandler(error, _request, response, next) {
  if (response.headersSent) {
    next(error)
    return
  }

  if (error instanceof ApiError) {
    response.status(error.status).json({
      success: false,
      error: { message: error.message },
    })
    return
  }

  if (error?.code === 11000) {
    response.status(409).json({
      success: false,
      error: { message: 'A record with the same unique values already exists.' },
    })
    return
  }

  if (error?.name === 'ValidationError' || error?.name === 'CastError' || error?.status === 400) {
    response.status(400).json({
      success: false,
      error: { message: 'Request validation failed.' },
    })
    return
  }

  response.status(500).json({
    success: false,
    error: { message: 'An unexpected server error occurred.' },
  })
}
