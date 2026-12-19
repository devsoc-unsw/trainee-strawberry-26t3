import { raw, Router } from "express"
import { requireAuth } from "../middlewares/requireAuth.ts"
import { checkFocus } from "../services/focusCheck.ts"
import { io } from "../socket.ts"
import { roomStore } from "../store.ts"

export const screenshotsRouter = Router()

screenshotsRouter.post(
  "/:roomId/screenshot",
  requireAuth,
  raw({ type: "image/*", limit: "5mb" }),
  async (req, res) => {
    const { roomId } = req.params
    const room = roomStore.read().find((item) => item.id === roomId)
    if (!room) {
      res.status(404).json({ message: "Room not found" })
      return
    }

    const member = room.members.find(
      (item) => item.userId === res.locals.user.id
    )
    if (!member) {
      res.status(403).json({ message: "Join this room first" })
      return
    }

    if (!Buffer.isBuffer(req.body) || req.body.length === 0) {
      res.status(400).json({ message: "Please send a screenshot image" })
      return
    }

    const result = await checkFocus(req.body, member.goal)
    if (!result.onTask) io.to(roomId).emit("offTask", member)
    res.json(result)
  }
)
