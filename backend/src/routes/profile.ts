import { Router } from "express"
import { requireAuth } from "../middlewares/requireAuth.ts"
import { userStore } from "../store.ts"

export const profileRouter = Router()

profileRouter.use(requireAuth)

profileRouter.get("/", (_req, res) => {
  res.json(res.locals.user)
})

profileRouter.patch("/", (req, res) => {
  const loggedInUser = res.locals.user
  const newDisplayName = req.body.displayName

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