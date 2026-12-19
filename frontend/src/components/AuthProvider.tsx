import type { LoginBody, SignupBody, User } from "backend/types"
import { type ReactNode, useEffect, useState } from "react"
import { api } from "@/lib/api"
import { AuthContext, clearToken, getToken, setToken } from "@/lib/auth"

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(() => Boolean(getToken()))

  useEffect(() => {
    if (!getToken()) return

    let cancelled = false
    api
      .getProfile()
      .then((profile) => {
        if (!cancelled) setUser(profile)
      })
      .catch(() => {
        clearToken()
        if (!cancelled) setUser(null)
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [])

  const login = async (body: LoginBody) => {
    const res = await api.login(body)
    setToken(res.token)
    setUser(res.user)
  }

  const signup = async (body: SignupBody) => {
    const res = await api.signup(body)
    setToken(res.token)
    setUser(res.user)
  }

  const logout = () => {
    clearToken()
    setUser(null)
  }

  return (
    <AuthContext value={{ user, isLoading, login, signup, logout, setUser }}>
      {children}
    </AuthContext>
  )
}
