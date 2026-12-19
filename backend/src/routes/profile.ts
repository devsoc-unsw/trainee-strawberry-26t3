import { Router } from "express"
import type { Request } from "express"
import { userStore } from "../store.ts"

export const profileRouter = Router()

function getLoggedInUser(req: Request) {
  const header = req.headers.authorization // looks like "Bearer abc-123"
  if (header === undefined) {
    return null
  }

  const token = header.replace("Bearer ", "") // leaves just "abc-123"

  // Our token is the user's id, so find the user with that id
  const users = userStore.read()
  for (const user of users) {
    if (user.id === token) {
      return user
    }
  }
  return null
}

profileRouter.get("/", (req, res) => {
  const user = getLoggedInUser(req)

  if (user === null) {
    res.status(401).json({ message: "Please log in first" })
    return
  }

  res.json({
    id: user.id,
    email: user.email,
    displayName: user.displayName,
  })
})

profileRouter.patch("/", (_req, res) => {
  const loggedInUser = getLoggedInUser(_req)

  if (loggedInUser === null) {
    res.status(401).json({ message: "Please log in first" })
    return
  }

  const newDisplayName = _req.body.displayName

  // Load all users, change this user's name, then save them all again
  const users = userStore.read()
  for (const user of users) {
    if (user.id === loggedInUser.id) {
      user.displayName = newDisplayName
    }
  }
  userStore.write(users)

  res.json({
    id: loggedInUser.id,
    email: loggedInUser.email,
    displayName: newDisplayName,
  })
})