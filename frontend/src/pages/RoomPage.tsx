import { useEffect, useState, type FormEvent } from "react"
import { Link, useParams } from "react-router"
import type { Room } from "backend/types"
import { ArrowLeft, LockKeyhole, Pencil, Play, Users } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useAuth } from "@/lib/auth"
import { api } from "@/lib/api"

export const RoomPage = () => {
  const { roomId = "" } = useParams()
  const { user } = useAuth()
  const [room, setRoom] = useState<Room | null>(null)
  const [goal, setGoal] = useState("")
  const [code, setCode] = useState("")
  const [loading, setLoading] = useState(true)
  const [joining, setJoining] = useState(false)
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
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [roomId])

  const join = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setJoining(true)
    setError("")
    try {
      const updated = await api.joinRoom(roomId, {
        goal: goal.trim(),
        ...(code.trim() ? { code: code.trim() } : {}),
      })
      setRoom(updated)
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Could not join this room."
      )
    } finally {
      setJoining(false)
    }
  }

  if (loading)
    return (
      <div className="py-16 text-center text-muted-foreground">
        Loading room…
      </div>
    )
  if (!room) return <RoomError message={error || "Room not found."} />

  const isMember = room.members.some((member) => member.userId === user?.id)
  const isOwner = room.ownerId === user?.id
  const isFull = room.members.length >= room.maxMembers

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <Button
        variant="ghost"
        size="sm"
        nativeButton={false}
        render={<Link to="/rooms" />}
      >
        <ArrowLeft data-icon="inline-start" /> All rooms
      </Button>
      <section className="space-y-6 rounded-2xl border bg-card p-6 sm:p-8">
        <header className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              {room.isPrivate && (
                <>
                  <LockKeyhole className="size-4" /> Private room <span>·</span>
                </>
              )}
              <span>
                {room.members.length} of {room.maxMembers} members
              </span>
            </div>
            <h1 className="text-3xl font-semibold tracking-tight">
              {room.name}
            </h1>
            <p className="text-muted-foreground">
              {room.focusMinutes} minutes of focus, then {room.breakMinutes}{" "}
              minutes to reset.
            </p>
          </div>
          {isOwner && (
            <Button
              variant="outline"
              nativeButton={false}
              render={<Link to={`/rooms/${room.id}/edit`} />}
            >
              <Pencil data-icon="inline-start" /> Edit room
            </Button>
          )}
        </header>

        {room.isPrivate && isMember && (
          <div className="rounded-xl bg-muted/60 px-4 py-3 text-sm">
            <span className="text-muted-foreground">Room code </span>
            <span className="font-mono font-semibold tracking-widest">
              {room.code}
            </span>
          </div>
        )}

        {error && (
          <p className="text-sm text-destructive" role="alert">
            {error}
          </p>
        )}

        {isMember ? (
          <Button
            size="lg"
            nativeButton={false}
            render={<Link to={`/rooms/${room.id}/study`} />}
          >
            <Play data-icon="inline-start" /> Go to study room
          </Button>
        ) : isFull ? (
          <p className="rounded-xl bg-muted px-4 py-3 text-sm text-muted-foreground">
            This room has reached its member limit.
          </p>
        ) : (
          <Card className="max-w-xl">
            <CardHeader>
              <CardTitle>Join this room</CardTitle>
              <CardDescription>
                Share what you’re working on so your group can cheer you on.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={join} className="space-y-4">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="study-goal">What are you working on?</Label>
                  <Input
                    id="study-goal"
                    required
                    maxLength={120}
                    value={goal}
                    onChange={(event) => setGoal(event.target.value)}
                    placeholder="e.g. Review lecture notes"
                  />
                </div>
                {room.isPrivate && (
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="room-code">Room code</Label>
                    <Input
                      id="room-code"
                      required
                      value={code}
                      onChange={(event) =>
                        setCode(event.target.value.toUpperCase())
                      }
                      placeholder="Enter the room code"
                    />
                  </div>
                )}
                <Button type="submit" disabled={joining || !goal.trim()}>
                  <Users data-icon="inline-start" />{" "}
                  {joining ? "Joining…" : "Join room"}
                </Button>
              </form>
            </CardContent>
          </Card>
        )}
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Study group</h2>
        {room.members.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No one has joined yet. Be the first to set a goal.
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {room.members.map((member) => (
              <Card key={member.userId} size="sm">
                <CardContent className="flex items-center gap-3 py-1">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary font-medium">
                    {member.displayName.slice(0, 1).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-medium">{member.displayName}</p>
                    <p className="truncate text-muted-foreground">
                      {member.goal}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

const RoomError = ({ message }: { message: string }) => (
  <div className="mx-auto max-w-xl space-y-4 py-12 text-center">
    <h1 className="text-2xl font-semibold">Couldn’t open this room</h1>
    <p className="text-muted-foreground">{message}</p>
    <Button
      variant="outline"
      nativeButton={false}
      render={<Link to="/rooms" />}
    >
      Back to rooms
    </Button>
  </div>
)
