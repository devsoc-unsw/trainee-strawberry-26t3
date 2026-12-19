import { Router, type Response } from "express"
import { requireAuth } from "../middlewares/requireAuth.ts"
import { io } from "../socket.ts"
import { roomStore } from "../store.ts"

export const timerRouter = Router()

const setTimer = (
  roomId: string,
  timerStartedAt: string | null,
  userId: string,
  res: Response
) => {
  const rooms = roomStore.read()
  const room = rooms.find((item) => item.id === roomId)

  if (!room) {
    res.status(404).json({ message: "Room not found" })
    return
  }

  if (!room.members.some((member) => member.userId === userId)) {
    res
      .status(403)
      .json({ message: "Join this room before changing its timer" })
    return
  }

  room.timerStartedAt = timerStartedAt
  roomStore.write(rooms)
  io.to(roomId).emit("timerChanged", timerStartedAt)
  res.json(room)
}

timerRouter.post("/:roomId/timer/start", requireAuth, (req, res) => {
  setTimer(req.params.roomId, new Date().toISOString(), res.locals.user.id, res)
})

timerRouter.post("/:roomId/timer/stop", requireAuth, (req, res) => {
  setTimer(req.params.roomId, null, res.locals.user.id, res)
})
