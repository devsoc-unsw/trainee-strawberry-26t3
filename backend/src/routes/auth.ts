import { Router } from "express"

export const authRouter = Router()

authRouter.post("/signup", (_req, res) => {
  res.status(501).json({ message: "Sign up is not implemented" })
})

authRouter.post("/login", (_req, res) => {
  res.status(501).json({ message: "Log in is not implemented" })
})
