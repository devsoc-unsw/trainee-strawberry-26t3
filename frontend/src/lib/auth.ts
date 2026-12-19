import type { LoginBody, SignupBody, User } from "backend/types"
import { createContext, useContext } from "react"

const TOKEN_KEY = "token"

export const getToken = (): string | null => localStorage.getItem(TOKEN_KEY)

export const setToken = (token: string): void => {
  localStorage.setItem(TOKEN_KEY, token)
}

export const clearToken = (): void => {
  localStorage.removeItem(TOKEN_KEY)
}

export type AuthContextValue = {
  user: User | null
  isLoading: boolean
  login: (body: LoginBody) => Promise<void>
  signup: (body: SignupBody) => Promise<void>
  logout: () => void
  setUser: (user: User) => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)

export const useAuth = (): AuthContextValue => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider")
  return ctx
}
