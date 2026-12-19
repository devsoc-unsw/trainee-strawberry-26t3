import { Router } from "express"
import { requireAuth } from "../middlewares/requireAuth.ts"

export const timerRouter = Router()

timerRouter.post("/:roomId/timer/start", requireAuth, (_req, res) => {
  res.status(501).json({ message: "Start timer is not implemented" })
})

timerRouter.post("/:roomId/timer/stop", requireAuth, (_req, res) => {
  res.status(501).json({ message: "Stop timer is not implemented" })
})
