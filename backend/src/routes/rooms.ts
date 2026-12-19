import { randomBytes, randomUUID } from "node:crypto"
import { Router } from "express"
import { requireAuth } from "../middlewares/requireAuth.ts"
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

roomsRouter.post("/", requireAuth, (req, res) => {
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
    ownerId: res.locals.user.id,
    members: [],
  }

  rooms.push(newRoom)
  roomStore.write(rooms)

  res.status(201).json(newRoom)
})

roomsRouter.get("/:roomId", requireAuth, (_req, res) => {
  const roomId = _req.params.roomId

  const room = roomStore.read().find((r) => r.id === roomId)

  if (!room) {
    res.status(404).json({ message: "Room not found" })
    return
  }

  res.json(room)
})

roomsRouter.patch("/:roomId", requireAuth, (_req, res) => {
  const { roomId } = _req.params

  const room = roomStore.read().find((r) => r.id === roomId)

  if (!room) {
    res.status(404).json({ message: "Room not found" })
    return
  }

  const body: unknown = _req.body

  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    res.status(400).json({ message: "Invalid room details" })
    return
  }

  const { name, isPrivate, maxMembers, focusMinutes, breakMinutes } = body as Partial<RoomBody>

  if (
    (name !== undefined && (typeof name !== "string" || !name.trim())) ||
    (isPrivate !== undefined && typeof isPrivate !== "boolean") ||
    (maxMembers !== undefined && (!Number.isInteger(maxMembers) || maxMembers <= 0)) ||
    (focusMinutes !== undefined && (!Number.isInteger(focusMinutes) || focusMinutes <= 0)) ||
    (breakMinutes !== undefined && (!Number.isInteger(breakMinutes) || breakMinutes <= 0))
  ) {
    res.status(400).json({ message: "Invalid room details" })
    return
  }

  // change the room details
  if (name !== undefined) room.name = name.trim()
  if (isPrivate !== undefined) room.isPrivate = isPrivate
  if (maxMembers !== undefined) room.maxMembers = maxMembers
  if (focusMinutes !== undefined) room.focusMinutes = focusMinutes
  if (breakMinutes !== undefined) room.breakMinutes = breakMinutes

  // save the updated room
  const rooms = roomStore.read()
  const index = rooms.findIndex((r) => r.id === roomId)
  rooms[index] = room
  roomStore.write(rooms)

  res.status(200).json(room)
})

roomsRouter.post("/:roomId/join", requireAuth, (_req, res) => {
  const roomId = _req.params.roomId

  const room = roomStore.read().find((r) => r.id === roomId)

  if (!room) {
    res.status(404).json({ message: "Room not found" })
    return
  }

  const { id: userId, displayName } = res.locals.user
  room.members.push({ userId, displayName, goal: "Demo Goal" }) // TODO

  res.status(200).json({ message: "Successfully joined room" })
})
