import { randomBytes, randomUUID } from "node:crypto"
import { Router } from "express"
import { requireAuth } from "../middlewares/requireAuth.ts"
import { roomStore } from "../store.ts"
import type {
  JoinRoomBody,
  Room,
  RoomBody,
  RoomSummary,
  UpdateGoalBody,
} from "../types.ts"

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
  const body: unknown = req.body

  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    res.status(400).json({ message: "Invalid room details" })
    return
  }

  const { name, isPrivate, maxMembers, focusMinutes, breakMinutes } =
    body as Partial<RoomBody>

  if (
    typeof name !== "string" ||
    !name.trim() ||
    typeof isPrivate !== "boolean" ||
    typeof maxMembers !== "number" ||
    !Number.isInteger(maxMembers) ||
    maxMembers <= 0 ||
    typeof focusMinutes !== "number" ||
    !Number.isInteger(focusMinutes) ||
    focusMinutes <= 0 ||
    typeof breakMinutes !== "number" ||
    !Number.isInteger(breakMinutes) ||
    breakMinutes <= 0
  ) {
    res.status(400).json({ message: "Invalid room details" })
    return
  }

  const rooms = roomStore.read()
  const user = res.locals.user
  const newRoom: Room = {
    id: randomUUID(),
    code: randomBytes(3).toString("hex").toUpperCase(),
    name: name.trim(),
    isPrivate,
    maxMembers,
    focusMinutes,
    breakMinutes,
    timerStartedAt: null,
    ownerId: user.id,
    members: [
      {
        userId: user.id,
        displayName: user.displayName,
        goal: "Hosting this room",
      },
    ],
  }

  rooms.push(newRoom)
  roomStore.write(rooms)

  res.status(201).json(newRoom)
})

roomsRouter.get("/:roomId", requireAuth, (_req, res) => {
  const roomId = _req.params.roomId
  const room = roomStore.read().find((item) => item.id === roomId)

  if (!room) {
    res.status(404).json({ message: "Room not found" })
    return
  }

  const user = res.locals.user
  const isMember = room.members.some((member) => member.userId === user.id)
  if (room.isPrivate && room.ownerId !== user.id && !isMember) {
    res.json({ ...room, code: "" })
    return
  }

  res.json(room)
})

roomsRouter.patch("/:roomId", requireAuth, (_req, res) => {
  const { roomId } = _req.params
  const rooms = roomStore.read()
  const room = rooms.find((item) => item.id === roomId)

  if (!room) {
    res.status(404).json({ message: "Room not found" })
    return
  }

  if (room.ownerId !== res.locals.user.id) {
    res.status(403).json({ message: "Only the room owner can edit this room" })
    return
  }

  const body: unknown = _req.body
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    res.status(400).json({ message: "Invalid room details" })
    return
  }

  const { name, isPrivate, maxMembers, focusMinutes, breakMinutes } =
    body as Partial<RoomBody>

  if (
    (name !== undefined && (typeof name !== "string" || !name.trim())) ||
    (isPrivate !== undefined && typeof isPrivate !== "boolean") ||
    (maxMembers !== undefined &&
      (typeof maxMembers !== "number" ||
        !Number.isInteger(maxMembers) ||
        maxMembers <= 0)) ||
    (focusMinutes !== undefined &&
      (typeof focusMinutes !== "number" ||
        !Number.isInteger(focusMinutes) ||
        focusMinutes <= 0)) ||
    (breakMinutes !== undefined &&
      (typeof breakMinutes !== "number" ||
        !Number.isInteger(breakMinutes) ||
        breakMinutes <= 0))
  ) {
    res.status(400).json({ message: "Invalid room details" })
    return
  }

  if (name !== undefined) room.name = name.trim()
  if (isPrivate !== undefined) room.isPrivate = isPrivate
  if (maxMembers !== undefined) room.maxMembers = maxMembers
  if (focusMinutes !== undefined) room.focusMinutes = focusMinutes
  if (breakMinutes !== undefined) room.breakMinutes = breakMinutes

  roomStore.write(rooms)
  res.json(room)
})

roomsRouter.post("/:roomId/join", requireAuth, (_req, res) => {
  const { roomId } = _req.params
  const rooms = roomStore.read()
  const room = rooms.find((item) => item.id === roomId)

  if (!room) {
    res.status(404).json({ message: "Room not found" })
    return
  }

  const body: unknown = _req.body
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    res.status(400).json({ message: "Please provide a goal and room code" })
    return
  }

  const { goal, code } = body as Partial<JoinRoomBody>
  if (
    typeof goal !== "string" ||
    !goal.trim() ||
    (code !== undefined && typeof code !== "string")
  ) {
    res
      .status(400)
      .json({ message: "Please provide a goal and a valid room code" })
    return
  }

  const user = res.locals.user
  if (room.members.some((member) => member.userId === user.id)) {
    res.json(room)
    return
  }

  if (room.isPrivate && code?.trim().toUpperCase() !== room.code) {
    res.status(403).json({ message: "That room code is not correct" })
    return
  }

  if (room.members.length >= room.maxMembers) {
    res.status(409).json({ message: "This room is full" })
    return
  }

  room.members.push({
    userId: user.id,
    displayName: user.displayName,
    goal: goal.trim(),
  })
  roomStore.write(rooms)
  res.json(room)
})

roomsRouter.patch("/:roomId/goal", requireAuth, (req, res) => {
  const rooms = roomStore.read()
  const room = rooms.find((item) => item.id === req.params.roomId)
  if (!room) {
    res.status(404).json({ message: "Room not found" })
    return
  }

  const member = room.members.find((item) => item.userId === res.locals.user.id)
  if (!member) {
    res.status(403).json({ message: "Join this room first" })
    return
  }

  const { goal } = (req.body ?? {}) as Partial<UpdateGoalBody>
  if (typeof goal !== "string" || !goal.trim()) {
    res.status(400).json({ message: "Please provide a goal" })
    return
  }

  member.goal = goal.trim()
  roomStore.write(rooms)
  res.json(room)
})
