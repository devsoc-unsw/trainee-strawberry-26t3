import { useState, type FormEvent } from "react"
import type { RoomBody } from "backend/types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

const defaults: RoomBody = {
  name: "",
  isPrivate: false,
  maxMembers: 4,
  focusMinutes: 25,
  breakMinutes: 5,
}

type RoomFormProps = {
  initialValues?: RoomBody
  submitLabel: string
  onSubmit: (values: RoomBody) => Promise<void>
}

export const RoomForm = ({
  initialValues = defaults,
  submitLabel,
  onSubmit,
}: RoomFormProps) => {
  const [values, setValues] = useState<RoomBody>(initialValues)
  const [error, setError] = useState("")
  const [saving, setSaving] = useState(false)

  const update = <K extends keyof RoomBody>(key: K, value: RoomBody[K]) => {
    setValues((current) => ({ ...current, [key]: value }))
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError("")
    setSaving(true)
    try {
      await onSubmit({ ...values, name: values.name.trim() })
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Could not save this room."
      )
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <Label htmlFor="room-name">Room name</Label>
        <Input
          id="room-name"
          autoFocus
          required
          maxLength={80}
          value={values.name}
          onChange={(event) => update("name", event.target.value)}
          placeholder="e.g. Tuesday study group"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <NumberField
          id="max-members"
          label="Member limit"
          min={1}
          value={values.maxMembers}
          onChange={(value) => update("maxMembers", value)}
        />
        <NumberField
          id="focus-minutes"
          label="Focus minutes"
          min={1}
          value={values.focusMinutes}
          onChange={(value) => update("focusMinutes", value)}
        />
        <NumberField
          id="break-minutes"
          label="Break minutes"
          min={1}
          value={values.breakMinutes}
          onChange={(value) => update("breakMinutes", value)}
        />
      </div>

      <label className="flex cursor-pointer items-start gap-3 rounded-xl border p-4">
        <input
          type="checkbox"
          checked={values.isPrivate}
          onChange={(event) => update("isPrivate", event.target.checked)}
          className="mt-1 size-4 accent-primary"
        />
        <span className="space-y-1">
          <span className="block text-sm font-medium">Private room</span>
          <span className="block text-sm text-muted-foreground">
            People need the room code to join.
          </span>
        </span>
      </label>

      {error && (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      )}
      <div className="flex justify-end">
        <Button type="submit" disabled={saving || !values.name.trim()}>
          {saving ? "Saving…" : submitLabel}
        </Button>
      </div>
    </form>
  )
}

type NumberFieldProps = {
  id: string
  label: string
  min: number
  value: number
  onChange: (value: number) => void
}

const NumberField = ({ id, label, min, value, onChange }: NumberFieldProps) => (
  <div className="flex flex-col gap-2">
    <Label htmlFor={id}>{label}</Label>
    <Input
      id={id}
      type="number"
      min={min}
      step={1}
      required
      value={value}
      onChange={(event) => onChange(Number(event.target.value))}
    />
  </div>
)
