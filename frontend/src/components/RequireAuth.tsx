import { Navigate, Outlet } from "react-router"
import { useAuth } from "@/lib/auth"

export const RequireAuth = () => {
  const { user, isLoading } = useAuth()

  if (isLoading) return null
  if (!user) return <Navigate to="/login" replace />

  return <Outlet />
}
