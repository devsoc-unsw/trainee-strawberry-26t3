import { createServer } from "node:http"
import { app } from "./app.ts"
import { io } from "./socket.ts"

const port = Number(process.env.PORT) || 3000
const server = createServer(app)

io.attach(server)

server.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`)
})
