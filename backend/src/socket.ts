import { Server } from "socket.io"
import type { ClientToServerEvents, ServerToClientEvents } from "./types.ts"

export const io = new Server<ClientToServerEvents, ServerToClientEvents>()

io.on("connection", (socket) => {
  socket.on("joinRoom", () => {
    console.warn("joinRoom is not implemented")
  })

  socket.on("leaveRoom", () => {
    console.warn("leaveRoom is not implemented")
  })
})
