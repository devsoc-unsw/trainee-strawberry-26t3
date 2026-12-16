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
  _settings: TimerSettings,
  _now: Date
): TimerState => {
  throw new Error("getTimerState is not implemented")
}
