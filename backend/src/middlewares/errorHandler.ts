import type { ErrorRequestHandler } from "express"

/**
 * Sends errors thrown in routes as JSON. Set `status` on the error to choose
 * the response code; anything without a 4xx status is sent as a generic 500.
 */
// Express only treats this as an error handler if it takes four arguments.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err.status >= 400 && err.status < 500) {
    res.status(err.status).json({ message: err.message })
    return
  }
  console.error(err)
  res.status(500).json({ message: "Internal Server Error" })
}
