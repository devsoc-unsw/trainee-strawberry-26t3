import { useEffect, useMemo, useState } from "react"
import { Link, useParams } from "react-router"
import type { Room } from "backend/types"
import { ArrowLeft, Pause, Play, Users } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { api } from "@/lib/api"
import { useAuth } from "@/lib/auth"
import { getTimerState } from "@/lib/timer"

export const StudyPage = () => {
  const { roomId = "" } = useParams()
  const { user } = useAuth()
  const [room, setRoom] = useState<Room | null>(null)
  const [now, setNow] = useState(() => new Date())
  const [loading, setLoading] = useState(true)
  const [working, setWorking] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    let active = true
    const refresh = () =>
      api
        .getRoom(roomId)
        .then((data) => {
          if (active) setRoom(data)
        })
        .catch((cause: unknown) => {
          if (active)
            setError(
              cause instanceof Error
                ? cause.message
                : "Could not load this study room."
            )
        })
        .finally(() => {
          if (active) setLoading(false)
        })

    void refresh()
    const pollId = window.setInterval(() => {
      void refresh()
    }, 5000)
    const clockId = window.setInterval(() => setNow(new Date()), 1000)
    return () => {
      active = false
      window.clearInterval(pollId)
      window.clearInterval(clockId)
    }
  }, [roomId])

  const timer = useMemo(
    () => (room ? getTimerState(room, now) : null),
    [room, now]
  )

  const toggleTimer = async () => {
    if (!room) return
    setWorking(true)
    setError("")
    try {
      const updated =
        timer?.phase === "stopped"
          ? await api.startTimer(room.id)
          : await api.stopTimer(room.id)
      setRoom(updated)
      setNow(new Date())
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Could not update the timer."
      )
    } finally {
      setWorking(false)
    }
  }

  if (loading)
    return (
      <p className="py-16 text-center text-muted-foreground">
        Loading study room…
      </p>
    )
  if (!room || !timer) {
    return (
      <div className="mx-auto max-w-lg space-y-4 py-12 text-center">
        <h1 className="text-2xl font-semibold">Couldn’t open the study room</h1>
        <p className="text-muted-foreground">{error || "Room not found."}</p>
        <Button
          variant="outline"
          nativeButton={false}
          render={<Link to="/rooms" />}
        >
          Back to rooms
        </Button>
      </div>
    )
  }

  if (!room.members.some((member) => member.userId === user?.id)) {
    return (
      <div className="mx-auto max-w-lg space-y-4 py-12 text-center">
        <h1 className="text-2xl font-semibold">Join this room to study</h1>
        <p className="text-muted-foreground">
          You need to join the group before you can use its shared timer.
        </p>
        <Button
          variant="outline"
          nativeButton={false}
          render={<Link to={`/rooms/${room.id}`} />}
        >
          Back to room
        </Button>
      </div>
    )
  }

  const totalSeconds =
    timer.phase === "break" ? room.breakMinutes * 60 : room.focusMinutes * 60
  const progress =
    timer.phase === "stopped" ? 0 : 1 - timer.secondsLeft / totalSeconds
  const label =
    timer.phase === "stopped"
      ? "Ready when you are"
      : timer.phase === "focus"
        ? "Focus time"
        : "Break time"
  const minutes = Math.floor(timer.secondsLeft / 60)
    .toString()
    .padStart(2, "0")
  const seconds = (timer.secondsLeft % 60).toString().padStart(2, "0")

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <header className="flex items-center justify-between gap-4">
        <div>
          <Button
            variant="ghost"
            size="sm"
            nativeButton={false}
            render={<Link to={`/rooms/${room.id}`} />}
          >
            <ArrowLeft data-icon="inline-start" /> Back to {room.name}
          </Button>
          <h1 className="mt-3 text-2xl font-semibold tracking-tight">
            Study together
          </h1>
        </div>
        <span className="inline-flex items-center gap-2 rounded-full bg-muted px-3 py-1.5 text-sm text-muted-foreground">
          <Users className="size-4" /> {room.members.length}
        </span>
      </header>

      <Card className="items-center px-6 py-12 text-center sm:py-16">
        <CardContent className="flex w-full flex-col items-center gap-6">
          <div className="space-y-2">
            <p className="text-sm font-medium text-muted-foreground">{label}</p>
            <p
              className="font-mono text-7xl font-semibold tracking-tight tabular-nums sm:text-8xl"
              aria-live="off"
            >
              {minutes}:{seconds}
            </p>
            <p className="text-sm text-muted-foreground">
              {timer.phase === "break"
                ? `${room.focusMinutes} minute focus · ${room.breakMinutes} minute break`
                : `Next break in ${room.focusMinutes} minutes`}
            </p>
          </div>
          <div
            className="h-1.5 w-full max-w-sm overflow-hidden rounded-full bg-muted"
            aria-label={`${Math.round(progress * 100)}% through this phase`}
          >
            <div
              className="h-full rounded-full bg-primary transition-[width] duration-500"
              style={{
                width: `${Math.min(100, Math.max(0, progress * 100))}%`,
              }}
            />
          </div>
          <Button size="lg" onClick={toggleTimer} disabled={working}>
            {timer.phase === "stopped" ? (
              <Play data-icon="inline-start" />
            ) : (
              <Pause data-icon="inline-start" />
            )}
            {working
              ? "Updating…"
              : timer.phase === "stopped"
                ? "Start focus session"
                : "Stop session"}
          </Button>
          <p className="max-w-md text-sm text-muted-foreground">
            Everyone in this room shares the same timer. It refreshes
            automatically while you study.
          </p>
          {error && (
            <p className="text-sm text-destructive" role="alert">
              {error}
            </p>
          )}
        </CardContent>
      </Card>

      <section className="space-y-3">
        <h2 className="font-semibold">Working alongside you</h2>
        {room.members.length ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {room.members.map((member) => (
              <Card key={member.userId} size="sm">
                <CardContent className="flex items-center gap-3 py-1">
                  <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary text-sm font-medium">
                    {member.displayName.slice(0, 1).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">
                      {member.displayName}
                    </p>
                    <p className="truncate text-sm text-muted-foreground">
                      {member.goal}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            No one else has joined this room yet.
          </p>
        )}
      </section>
    </div>
  )
}
