import express from "express"
import { errorHandler } from "./middlewares/errorHandler.ts"

export const app = express()

app.use(express.json())

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" })
})

// Must stay after all routes
app.use(errorHandler)
