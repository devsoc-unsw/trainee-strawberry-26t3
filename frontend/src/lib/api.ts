import type { RoomSummary } from "backend/types"

const request = async <T>(
  method: "GET" | "POST" | "PATCH",
  path: string,
  body?: object
): Promise<T> => {
  const response = await fetch(`/api${path}`, {
    method,
    ...(body instanceof Blob
      ? { body }
      : body && {
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }),
  })
  const data = await response.json()
  if (!response.ok) throw new Error(data.message)
  return data
}

export const api = {
  getRooms: () => request<RoomSummary[]>("GET", "/rooms"),
}
