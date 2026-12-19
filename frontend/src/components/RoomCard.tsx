import type { RoomSummary } from "backend/types"
import { Clock, Globe, Lock, Users } from "lucide-react"
import { Link } from "react-router"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

export const RoomCard = ({ room }: { room: RoomSummary }) => {
  const isFull = room.memberCount >= room.maxMembers
  const isActive = room.timerStartedAt !== null

  return (
    <Card className="flex flex-col">
      <CardHeader>
        <CardTitle className="truncate">{room.name}</CardTitle>
        <CardDescription className="flex items-center gap-1.5">
          <Clock className="size-3.5 shrink-0" />
          <span>
            {room.focusMinutes}m focus / {room.breakMinutes}m break
          </span>
        </CardDescription>
        <CardAction>
          <Badge variant={room.isPrivate ? "secondary" : "outline"}>
            {room.isPrivate ? (
              <>
                <Lock data-icon="inline-start" />
                Private
              </>
            ) : (
              <>
                <Globe data-icon="inline-start" />
                Public
              </>
            )}
          </Badge>
        </CardAction>
      </CardHeader>

      <CardContent className="flex flex-1 flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
          <Users className="size-4" />
          {room.memberCount}/{room.maxMembers} members
        </span>
        {isActive ? (
          <Badge variant="default">In session</Badge>
        ) : (
          <Badge variant="outline">Idle</Badge>
        )}
        {isFull && <Badge variant="destructive">Full</Badge>}
      </CardContent>

      <CardFooter className="justify-end">
        <Button
          size="sm"
          variant={isFull ? "outline" : "default"}
          nativeButton={false}
          render={<Link to={`/rooms/${room.id}`} />}
        >
          {isFull ? "View room" : "Open room"}
        </Button>
      </CardFooter>
    </Card>
  )
}
