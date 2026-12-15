'use client'

import { useState } from 'react'
import { Minus, Plus, Search, UsersRound } from 'lucide-react'
import { Switch } from '@/components/ui/switch'
import { useAvailability } from '@/app/contexts/AvailabilityContext'
import { DiningPicker } from './DiningPicker'

export function AvailabilitySearchForm() {
  const {
    searchTerm,
    setSearchTerm,
    date,
    setDate,
    numPeople,
    setNumPeople,
    dinnerOnly,
    setDinnerOnly,
    preferredTime,
    setPreferredTime,
  } = useAvailability()
  const [editing, setEditing] = useState<string | null>(null)

  return (
    <div className="sticky top-0 z-10 bg-background py-3">
      <div className="mx-auto max-w-[620px]">
        <div className="search-controls">
          <DiningPicker kind="date" value={date} onChange={setDate} dinnerOnly={dinnerOnly} />
          <div className="guest-stepper flex min-w-0 items-center justify-center">
            <button
              type="button"
              aria-label="Decrease number of people"
              disabled={numPeople <= 1}
              onClick={() => setNumPeople(numPeople - 1)}
            >
              <Minus size={16} />
            </button>
            <label className="inline-flex items-center justify-center gap-1">
              <UsersRound size={16} className="guest-icon" />
              <input
                aria-label="Guests"
                type="text"
                inputMode="numeric"
                className="w-[3ch] text-center text-base tabular-nums"
                value={editing ?? numPeople}
                onFocus={(e) => e.currentTarget.select()}
                onBlur={() => setEditing(null)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') e.currentTarget.blur()
                }}
                onChange={(e) => {
                  const next = e.target.value
                  if (!/^\d{0,3}$/.test(next)) return
                  setEditing(next)
                  if (Number(next) > 0) setNumPeople(Number(next))
                }}
              />
            </label>
            <button
              type="button"
              aria-label="Increase number of people"
              onClick={() => setNumPeople(numPeople + 1)}
            >
              <Plus size={16} />
            </button>
          </div>
          <DiningPicker
            kind="time"
            value={preferredTime}
            onChange={setPreferredTime}
            dinnerOnly={dinnerOnly}
          />
        </div>
        <div className="mt-2 flex items-center justify-between gap-3">
          <label className="flex min-w-0 flex-1 items-center gap-2 rounded-xl bg-foreground/5 px-3 focus-within:ring-2 focus-within:ring-primary">
            <Search size={17} className="shrink-0 text-muted-foreground" />
            <input
              type="search"
              className="h-10 min-w-0 flex-1 outline-none placeholder:text-sm placeholder:text-muted-foreground"
              aria-label="Search restaurants"
              placeholder="Where?"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </label>
          <label className="flex cursor-pointer items-center gap-2 text-sm font-medium">
            Show only dinner
            <Switch
              checked={dinnerOnly}
              onCheckedChange={(checked) => {
                if (checked && preferredTime < '16:00') setPreferredTime('')
                setDinnerOnly(checked)
              }}
            />
          </label>
        </div>
      </div>
    </div>
  )
}
