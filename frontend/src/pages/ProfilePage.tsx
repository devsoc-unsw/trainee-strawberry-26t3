import { useState, type FormEvent } from "react"
import { useNavigate } from "react-router"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { api } from "@/lib/api"
import { useAuth } from "@/lib/auth"

export const ProfilePage = () => {
  const navigate = useNavigate()
  const { user, setUser, logout } = useAuth()
  const [displayName, setDisplayName] = useState(user?.displayName ?? "")

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    try {
      const updatedUser = await api.updateProfile({ displayName })
      setUser(updatedUser)
      toast.success("Profile updated")
    } catch (err) {
      toast.error((err as Error).message)
    }
  }

  const handleLogout = () => {
    logout()
    navigate("/login")
  }

  return (
    <div className="mx-auto flex max-w-md flex-col gap-6">
      <h1 className="text-2xl font-semibold">Profile</h1>
      <p className="text-muted-foreground">{user?.email}</p>

      <form onSubmit={handleSubmit}>
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="displayName">Display name</FieldLabel>
            <Input
              id="displayName"
              required
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
            />
          </Field>
          <Button type="submit">Save</Button>
        </FieldGroup>
      </form>

      <Button variant="outline" onClick={handleLogout}>
        Log out
      </Button>
    </div>
  )
}
