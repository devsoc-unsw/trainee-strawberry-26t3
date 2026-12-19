import { type FormEvent, useEffect, useMemo, useRef, useState } from "react"
import { Link, useParams } from "react-router"
import type { Member, Room } from "backend/types"
import { ArrowLeft, Monitor, Pause, Play, Users } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { api } from "@/lib/api"
import { useAuth } from "@/lib/auth"
import { captureScreenshot } from "@/lib/screenshot"
import { socket } from "@/lib/socket"
import { getTimerState } from "@/lib/timer"

export const StudyPage = () => {
  const { roomId = "" } = useParams()
  const { user } = useAuth()
  const [room, setRoom] = useState<Room | null>(null)
  const [now, setNow] = useState(() => new Date())
  const [loading, setLoading] = useState(true)
  const [working, setWorking] = useState(false)
  const [error, setError] = useState("")
  const [sharing, setSharing] = useState(false)
  const [goalDraft, setGoalDraft] = useState<string | null>(null)
  const [savingGoal, setSavingGoal] = useState(false)
  const streamRef = useRef<MediaStream | null>(null)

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

  useEffect(() => {
    socket.connect()
    socket.emit("joinRoom", roomId)
    const onOffTask = (member: Member) => {
      const message =
        member.userId === user?.id
          ? "You're off task. Get back on track."
          : `${member.displayName} is off task. Get them back on track.`
      toast.warning(message)
      speechSynthesis.speak(new SpeechSynthesisUtterance(message))
    }
    const onTimerChanged = (timerStartedAt: Room["timerStartedAt"]) => {
      setRoom((current) => current && { ...current, timerStartedAt })
      setNow(new Date())
    }
    socket.on("offTask", onOffTask)
    socket.on("timerChanged", onTimerChanged)
    return () => {
      socket.emit("leaveRoom", roomId)
      socket.off("offTask", onOffTask)
      socket.off("timerChanged", onTimerChanged)
      socket.disconnect()
    }
  }, [roomId, user?.id])

  const timer = useMemo(
    () => (room ? getTimerState(room, now) : null),
    [room, now]
  )

  const focusing = timer?.phase === "focus"

  useEffect(() => {
    if (!sharing || !focusing) return
    const check = async () => {
      const stream = streamRef.current
      if (!stream) return
      try {
        await api.sendScreenshot(roomId, await captureScreenshot(stream))
      } catch (cause) {
        console.error(cause)
      }
    }
    const checkId = window.setInterval(() => void check(), 15_000)
    return () => window.clearInterval(checkId)
  }, [sharing, focusing, roomId])

  useEffect(
    () => () => streamRef.current?.getTracks().forEach((track) => track.stop()),
    []
  )

  const stopSharing = () => {
    streamRef.current?.getTracks().forEach((track) => track.stop())
    streamRef.current = null
    setSharing(false)
  }

  const toggleSharing = async () => {
    if (sharing) {
      stopSharing()
      return
    }
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
      })
      stream.getVideoTracks()[0]?.addEventListener("ended", stopSharing)
      streamRef.current = stream
      setSharing(true)
    } catch {
      // The user cancelled the screen picker.
    }
  }

  const saveGoal = async (event: FormEvent) => {
    event.preventDefault()
    if (!goalDraft?.trim()) return
    setSavingGoal(true)
    try {
      setRoom(await api.updateGoal(roomId, { goal: goalDraft }))
      setGoalDraft(null)
      toast.success("Goal updated")
    } catch (cause) {
      toast.error(
        cause instanceof Error ? cause.message : "Could not update your goal."
      )
    } finally {
      setSavingGoal(false)
    }
  }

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

  const me = room.members.find((member) => member.userId === user?.id)
  if (!me) {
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
          <Button variant="outline" onClick={toggleSharing}>
            <Monitor data-icon="inline-start" />
            {sharing ? "Stop sharing screen" : "Share screen"}
          </Button>
          <p className="max-w-md text-sm text-muted-foreground">
            Everyone in this room shares the same timer. While you share your
            screen, it's checked every 15 seconds during focus time.
          </p>
          {error && (
            <p className="text-sm text-destructive" role="alert">
              {error}
            </p>
          )}
        </CardContent>
      </Card>

      <form onSubmit={saveGoal} className="flex flex-col gap-2">
        <Label htmlFor="study-goal">What are you working on?</Label>
        <div className="flex gap-2">
          <Input
            id="study-goal"
            value={goalDraft ?? me.goal}
            onChange={(event) => setGoalDraft(event.target.value)}
          />
          <Button
            type="submit"
            disabled={savingGoal || goalDraft === null || !goalDraft.trim()}
          >
            Save
          </Button>
        </div>
      </form>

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
