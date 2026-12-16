import express from "express"
import { errorHandler } from "./middlewares/errorHandler.ts"
import { authRouter } from "./routes/auth.ts"
import { profileRouter } from "./routes/profile.ts"
import { roomsRouter } from "./routes/rooms.ts"
import { screenshotsRouter } from "./routes/screenshots.ts"
import { timerRouter } from "./routes/timer.ts"

export const app = express()

app.use(express.json())

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" })
})

app.use("/api/auth", authRouter)
app.use("/api/profile", profileRouter)
app.use("/api/rooms", roomsRouter)
app.use("/api/rooms", screenshotsRouter)
app.use("/api/rooms", timerRouter)

app.use(errorHandler)
