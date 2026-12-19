import { useCallback, useEffect, useMemo, useState } from "react"
import type { RoomSummary } from "backend/types"
import { Plus, Search } from "lucide-react"
import { Link } from "react-router"
import { RoomCard } from "@/components/RoomCard"
import { RoomCardSkeleton } from "@/components/RoomCardSkeleton"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { api } from "@/lib/api"

type VisibilityFilter = "all" | "public" | "private"

export const RoomListPage = () => {
  const [rooms, setRooms] = useState<RoomSummary[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [query, setQuery] = useState("")
  const [filter, setFilter] = useState<VisibilityFilter>("all")

  const loadRooms = useCallback(async () => {
    setLoading(true)
    setError(null)

    try {
      const data = await api.getRooms()
      setRooms(data)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load study rooms."
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let cancelled = false

    const fetchRooms = (isInitial: boolean) => {
      api
        .getRooms()
        .then((data) => {
          if (!cancelled) {
            setRooms(data)
            setError(null)
          }
        })
        .catch((err) => {
          if (!cancelled) {
            setError(
              err instanceof Error ? err.message : "Failed to load study rooms."
            )
          }
        })
        .finally(() => {
          if (!cancelled && isInitial) {
            setLoading(false)
          }
        })
    }

    fetchRooms(true)
    const intervalId = setInterval(() => fetchRooms(false), 2_000)

    return () => {
      cancelled = true
      clearInterval(intervalId)
    }
  }, [])

  const filteredRooms = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    return rooms.filter((room) => {
      if (filter === "public" && room.isPrivate) return false
      if (filter === "private" && !room.isPrivate) return false
      if (normalized && !room.name.toLowerCase().includes(normalized)) {
        return false
      }
      return true
    })
  }, [rooms, query, filter])

  const hasFilters = query.trim().length > 0 || filter !== "all"

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Study Rooms</h1>
          <p className="text-sm text-muted-foreground">
            Join a group timer or start a new room for your session.
          </p>
        </div>

        <Button nativeButton={false} render={<Link to="/rooms/new" />}>
          <Plus data-icon="inline-start" />
          Create room
        </Button>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search rooms..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-8"
            aria-label="Search rooms"
          />
        </div>

        <Tabs
          value={filter}
          onValueChange={(value) => setFilter(value as VisibilityFilter)}
        >
          <TabsList>
            <TabsTrigger value="all">All ({rooms.length})</TabsTrigger>
            <TabsTrigger value="public">
              Public ({rooms.filter((r) => !r.isPrivate).length})
            </TabsTrigger>
            <TabsTrigger value="private">
              Private ({rooms.filter((r) => r.isPrivate).length})
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <RoomCardSkeleton key={index} />
          ))}
        </div>
      ) : error ? (
        <Card>
          <CardHeader>
            <CardTitle>Could not load rooms</CardTitle>
            <CardDescription>{error}</CardDescription>
          </CardHeader>
          <CardFooter>
            <Button variant="outline" onClick={() => void loadRooms()}>
              Try again
            </Button>
          </CardFooter>
        </Card>
      ) : filteredRooms.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>
              {hasFilters ? "No matching rooms" : "No rooms yet"}
            </CardTitle>
          </CardHeader>
          <CardFooter className="gap-2">
            {hasFilters ? (
              <Button
                variant="outline"
                onClick={() => {
                  setQuery("")
                  setFilter("all")
                }}
              >
                Clear filters
              </Button>
            ) : (
              <Button nativeButton={false} render={<Link to="/rooms/new" />}>
                <Plus data-icon="inline-start" />
                Create room
              </Button>
            )}
          </CardFooter>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredRooms.map((room) => (
            <RoomCard key={room.id} room={room} />
          ))}
        </div>
      )}
    </div>
  )
}
