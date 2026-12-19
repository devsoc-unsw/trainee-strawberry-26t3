import { randomBytes, randomUUID } from "node:crypto"
import { Router } from "express"
import { roomStore } from "../store.ts"
import type { Room, RoomBody, RoomSummary } from "../types.ts"

export const roomsRouter = Router()

roomsRouter.get("/", (_req, res) => {
  const summaries: RoomSummary[] = roomStore.read().map((room) => ({
    id: room.id,
    name: room.name,
    isPrivate: room.isPrivate,
    maxMembers: room.maxMembers,
    focusMinutes: room.focusMinutes,
    breakMinutes: room.breakMinutes,
    timerStartedAt: room.timerStartedAt,
    memberCount: room.members.length,
  }))

  res.json(summaries)
})

roomsRouter.post("/", (req, res) => {
  const { name, isPrivate, maxMembers, focusMinutes, breakMinutes } =
    req.body as Partial<RoomBody>

  if (
    typeof name !== "string" ||
    !name.trim() ||
    typeof isPrivate !== "boolean" ||
    typeof maxMembers !== "number" ||
    typeof focusMinutes !== "number" ||
    typeof breakMinutes !== "number"
  ) {
    res.status(400).json({ message: "Invalid room details" })
    return
  }

  const rooms = roomStore.read()

  const newRoom: Room = {
    id: randomUUID(),
    code: randomBytes(3).toString("hex").toUpperCase(),
    name: name.trim(),
    isPrivate,
    maxMembers,
    focusMinutes,
    breakMinutes,
    timerStartedAt: null,
    ownerId: "demo-user", // TODO
    members: [],
  }

  rooms.push(newRoom)
  roomStore.write(rooms)

  res.status(201).json(newRoom)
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
