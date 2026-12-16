import { raw, Router } from "express"

export const screenshotsRouter = Router()

screenshotsRouter.post(
  "/:roomId/screenshot",
  raw({ type: "image/*", limit: "5mb" }),
  (_req, res) => {
    res.status(501).json({ message: "Focus check is not implemented" })
  }
)
