import type { RequestHandler } from "express"

export const requireAuth: RequestHandler = (_req, res) => {
  res.status(501).json({ message: "Auth check is not implemented" })
}
