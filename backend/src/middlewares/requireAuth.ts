import type { RequestHandler } from "express"
import { userStore } from "../store.ts"
import type { User } from "../types.ts"

declare global {
  namespace Express {
    interface Locals {
      user: User
    }
  }
}

export const requireAuth: RequestHandler = (req, res, next) => {
  const header = req.headers.authorization
  if (!header?.startsWith("Bearer ")) {
    res.status(401).json({ message: "Please log in first" })
    return
  }

  const token = header.slice("Bearer ".length)
  const user = userStore.read().find((u) => u.id === token)
  if (!user) {
    res.status(401).json({ message: "Please log in first" })
    return
  }

  res.locals.user = {
    id: user.id,
    email: user.email,
    displayName: user.displayName,
  }
  next()
}
