import { Router } from "express"
import { createHash, randomUUID } from "node:crypto"
import type {
  AuthResponse,
  LoginBody,
  SignupBody,
  StoredUser,
  User,
} from "../types.ts"
import { userStore } from "../store.ts"

export const authRouter = Router()

function hashPassword(password: string) {
  return createHash("sha256").update(password).digest("hex")
}

authRouter.post("/signup", (_req, res) => {
  const email = _req.body.email
  const password = _req.body.password
  const displayName = _req.body.displayName

  const newUser = {
    id: randomUUID(),
    email: email,
    displayName: displayName,
    passwordHash: hashPassword(password),
  }

  // Load all users, add the new one, then save them all again
  const users = userStore.read()
  users.push(newUser)
  userStore.write(users)

  res.json({
    token: newUser.id,
    user: {
      id: newUser.id,
      email: newUser.email,
      displayName: newUser.displayName,
    },
  })
})

authRouter.post("/login", (req, res) => {
  const email = req.body.email
  const password = req.body.password

  // Look through every user to find the one with this email
  const users = userStore.read()
  let foundUser = null
  for (const user of users) {
    if (user.email === email) {
      foundUser = user
    }
  }

  // No user with that email
  if (foundUser === null) {
    res.status(401).json({ message: "Incorrect email or password" })
    return
  }

  // Wrong password
  if (foundUser.passwordHash !== hashPassword(password)) {
    res.status(401).json({ message: "Incorrect email or password" })
    return
  }

  // Everything matches, so log them in
  res.json({
    token: foundUser.id,
    user: {
      id: foundUser.id,
      email: foundUser.email,
      displayName: foundUser.displayName,
    },
  })
})
