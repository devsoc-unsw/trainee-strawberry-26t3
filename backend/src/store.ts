import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs"
import type { Room, StoredUser } from "./types.ts"

const dataDir = new URL("../data/", import.meta.url)

const createStore = <T>(fileName: string) => {
  const file = new URL(fileName, dataDir)

  return {
    read: (): T[] =>
      existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : [],
    write: (items: T[]) => {
      mkdirSync(dataDir, { recursive: true })
      writeFileSync(file, JSON.stringify(items, null, 2))
    },
  }
}

export const userStore = createStore<StoredUser>("users.json")
export const roomStore = createStore<Room>("rooms.json")
