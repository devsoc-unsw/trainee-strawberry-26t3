import { Router } from "express"

export const timerRouter = Router()

timerRouter.post("/:roomId/timer/start", (_req, res) => {
  res.status(501).json({ message: "Start timer is not implemented" })
})

timerRouter.post("/:roomId/timer/stop", (_req, res) => {
  res.status(501).json({ message: "Stop timer is not implemented" })
})
