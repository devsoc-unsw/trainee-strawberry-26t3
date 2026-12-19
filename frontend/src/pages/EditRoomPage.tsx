import { useEffect, useState } from "react"
import { Link, useNavigate, useParams } from "react-router"
import type { Room, RoomBody } from "backend/types"
import { RoomForm } from "@/components/RoomForm"
import { Button } from "@/components/ui/button"
import { api } from "@/lib/api"

export const EditRoomPage = () => {
  const { roomId = "" } = useParams()
  const navigate = useNavigate()
  const [room, setRoom] = useState<Room | null>(null)
  const [error, setError] = useState("")

  useEffect(() => {
    let active = true
    api
      .getRoom(roomId)
      .then((data) => {
        if (active) setRoom(data)
      })
      .catch((cause: unknown) => {
        if (active)
          setError(
            cause instanceof Error ? cause.message : "Could not load this room."
          )
      })
    return () => {
      active = false
    }
  }, [roomId])

  if (!room && !error)
    return (
      <p className="py-16 text-center text-muted-foreground">Loading room…</p>
    )

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <header className="space-y-2">
        <Button
          variant="ghost"
          size="sm"
          nativeButton={false}
          render={<Link to={`/rooms/${roomId}`} />}
        >
          ← Back to room
        </Button>
        <h1 className="text-3xl font-semibold tracking-tight">Edit room</h1>
        <p className="text-muted-foreground">
          Update the room name, privacy, and timer settings.
        </p>
      </header>
      {error ? (
        <div
          className="space-y-4 rounded-xl border border-destructive/30 p-5"
          role="alert"
        >
          <p className="text-sm text-destructive">{error}</p>
          <Button
            variant="outline"
            nativeButton={false}
            render={<Link to="/rooms" />}
          >
            Back to rooms
          </Button>
        </div>
      ) : room ? (
        <section className="rounded-2xl border bg-card p-6 sm:p-8">
          <RoomForm
            key={room.id}
            initialValues={roomDetails(room)}
            submitLabel="Save changes"
            onSubmit={async (values: RoomBody) => {
              await api.updateRoom(room.id, values)
              navigate(`/rooms/${room.id}`)
            }}
          />
        </section>
      ) : null}
    </div>
  )
}

const roomDetails = ({
  name,
  isPrivate,
  maxMembers,
  focusMinutes,
  breakMinutes,
}: Room): RoomBody => ({
  name,
  isPrivate,
  maxMembers,
  focusMinutes,
  breakMinutes,
})
