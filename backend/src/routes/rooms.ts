import { Router } from "express"

export const roomsRouter = Router()

roomsRouter.get("/", (_req, res) => {
  res.status(501).json({ message: "List rooms is not implemented" })
})

roomsRouter.post("/", (_req, res) => {
  res.status(501).json({ message: "Create room is not implemented" })
})

roomsRouter.get("/:roomId", (_req, res) => {
  res.status(501).json({ message: "View room is not implemented" })
})

roomsRouter.patch("/:roomId", (_req, res) => {
  res.status(501).json({ message: "Edit room is not implemented" })
})

roomsRouter.post("/:roomId/join", (_req, res) => {
  res.status(501).json({ message: "Join room is not implemented" })
})
