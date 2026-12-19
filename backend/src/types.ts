export type User = {
  id: string
  email: string
  displayName: string
}

export type StoredUser = User & {
  passwordHash: string
}

export type Member = {
  userId: string
  displayName: string
  goal: string
}

export type Room = {
  id: string
  code: string
  name: string
  isPrivate: boolean
  maxMembers: number
  focusMinutes: number
  breakMinutes: number
  timerStartedAt: string | null
  ownerId: string
  members: Member[]
}

export type RoomSummary = Pick<
  Room,
  | "id"
  | "name"
  | "isPrivate"
  | "maxMembers"
  | "focusMinutes"
  | "breakMinutes"
  | "timerStartedAt"
> & {
  memberCount: number
}

export type SignupBody = {
  email: string
  password: string
  displayName: string
}

export type LoginBody = Pick<SignupBody, "email" | "password">

export type AuthResponse = {
  token: string
  user: User
}

export type UpdateProfileBody = Pick<User, "displayName">

export type RoomBody = Pick<
  Room,
  "name" | "isPrivate" | "maxMembers" | "focusMinutes" | "breakMinutes"
>

export type UpdateGoalBody = Pick<Member, "goal">

export type JoinRoomBody = {
  goal: string
  code?: string
}

export type FocusResult = {
  onTask: boolean
}

export type ServerToClientEvents = {
  offTask: (member: Member) => void
  timerChanged: (timerStartedAt: Room["timerStartedAt"]) => void
}

export type ClientToServerEvents = {
  joinRoom: (roomId: string) => void
  leaveRoom: (roomId: string) => void
}
