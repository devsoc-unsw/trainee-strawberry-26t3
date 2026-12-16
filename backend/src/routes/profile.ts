import { Router } from "express"

export const profileRouter = Router()

profileRouter.get("/", (_req, res) => {
  res.status(501).json({ message: "View profile is not implemented" })
})

profileRouter.patch("/", (_req, res) => {
  res.status(501).json({ message: "Edit profile is not implemented" })
})
