import type { Room } from "backend/types"

type TimerSettings = Pick<
  Room,
  "focusMinutes" | "breakMinutes" | "timerStartedAt"
>

type TimerState = {
  phase: "stopped" | "focus" | "break"
  secondsLeft: number
}

export const getTimerState = (
  settings: TimerSettings,
  now: Date
): TimerState => {
  const focusSeconds = Math.max(1, settings.focusMinutes) * 60
  const breakSeconds = Math.max(1, settings.breakMinutes) * 60

  if (!settings.timerStartedAt) {
    return { phase: "stopped", secondsLeft: focusSeconds }
  }

  const startedAt = new Date(settings.timerStartedAt).getTime()
  if (!Number.isFinite(startedAt)) {
    return { phase: "stopped", secondsLeft: focusSeconds }
  }

  const elapsed = Math.max(0, Math.floor((now.getTime() - startedAt) / 1000))
  const cycleSeconds = focusSeconds + breakSeconds
  const cyclePosition = elapsed % cycleSeconds

  if (cyclePosition < focusSeconds) {
    return { phase: "focus", secondsLeft: focusSeconds - cyclePosition }
  }

  return { phase: "break", secondsLeft: cycleSeconds - cyclePosition }
}
