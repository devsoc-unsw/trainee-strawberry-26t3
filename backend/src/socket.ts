import { Server } from "socket.io"
import type { ClientToServerEvents, ServerToClientEvents } from "./types.ts"

export const io = new Server<ClientToServerEvents, ServerToClientEvents>()

io.on("connection", (socket) => {
  socket.on("joinRoom", (roomId) => {
    void socket.join(roomId)
  })

  socket.on("leaveRoom", (roomId) => {
    void socket.leave(roomId)
  })
})
