import { raw, Router } from "express"
import { requireAuth } from "../middlewares/requireAuth.ts"

export const screenshotsRouter = Router()

screenshotsRouter.post(
  "/:roomId/screenshot",
  requireAuth,
  raw({ type: "image/*", limit: "5mb" }),
  (_req, res) => {
    res.status(501).json({ message: "Focus check is not implemented" })
  }
)
