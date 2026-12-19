import { Link, useNavigate } from "react-router"
import { RoomForm } from "@/components/RoomForm"
import { Button } from "@/components/ui/button"
import { api } from "@/lib/api"

export const CreateRoomPage = () => {
  const navigate = useNavigate()

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <header className="space-y-2">
        <Button
          variant="ghost"
          size="sm"
          nativeButton={false}
          render={<Link to="/rooms" />}
        >
          ← All rooms
        </Button>
        <h1 className="text-3xl font-semibold tracking-tight">
          Create a study room
        </h1>
        <p className="text-muted-foreground">
          Set up a shared focus timer and invite your study group.
        </p>
      </header>
      <section className="rounded-2xl border bg-card p-6 sm:p-8">
        <RoomForm
          submitLabel="Create room"
          onSubmit={async (values) => {
            const room = await api.createRoom(values)
            navigate(`/rooms/${room.id}`)
          }}
        />
      </section>
    </div>
  )
}
