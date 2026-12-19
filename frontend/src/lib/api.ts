import type {
  AuthResponse,
  FocusResult,
  JoinRoomBody,
  LoginBody,
  Room,
  RoomBody,
  RoomSummary,
  SignupBody,
  UpdateGoalBody,
  UpdateProfileBody,
  User,
} from "backend/types"
import { clearToken, getToken } from "@/lib/auth"

const request = async <T>(
  method: "GET" | "POST" | "PATCH",
  path: string,
  body?: object
): Promise<T> => {
  const token = getToken()
  const headers: Record<string, string> = {}
  if (token) headers.Authorization = `Bearer ${token}`
  if (body && !(body instanceof Blob)) {
    headers["Content-Type"] = "application/json"
  }

  const response = await fetch(`/api${path}`, {
    method,
    headers,
    ...(body instanceof Blob
      ? { body }
      : body && { body: JSON.stringify(body) }),
  })
  if (response.status === 401) clearToken()

  const data = await response.json()
  if (!response.ok) throw new Error(data.message)
  return data
}

export const api = {
  signup: (body: SignupBody) =>
    request<AuthResponse>("POST", "/auth/signup", body),
  login: (body: LoginBody) =>
    request<AuthResponse>("POST", "/auth/login", body),

  getProfile: () => request<User>("GET", "/profile"),
  updateProfile: (body: UpdateProfileBody) =>
    request<User>("PATCH", "/profile", body),
  getRooms: () => request<RoomSummary[]>("GET", "/rooms"),
  createRoom: (roomDetails: RoomBody) =>
    request<Room>("POST", "/rooms", roomDetails),
  getRoom: (roomId: string) => request<Room>("GET", `/rooms/${roomId}`),
  updateRoom: (roomId: string, roomDetails: Partial<RoomBody>) =>
    request<Room>("PATCH", `/rooms/${roomId}`, roomDetails),
  joinRoom: (roomId: string, details: JoinRoomBody) =>
    request<Room>("POST", `/rooms/${roomId}/join`, details),
  startTimer: (roomId: string) =>
    request<Room>("POST", `/rooms/${roomId}/timer/start`),
  stopTimer: (roomId: string) =>
    request<Room>("POST", `/rooms/${roomId}/timer/stop`),
  updateGoal: (roomId: string, body: UpdateGoalBody) =>
    request<Room>("PATCH", `/rooms/${roomId}/goal`, body),
  sendScreenshot: (roomId: string, screenshot: Blob) =>
    request<FocusResult>("POST", `/rooms/${roomId}/screenshot`, screenshot),
}
