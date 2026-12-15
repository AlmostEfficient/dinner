'use client'

import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'
import { CalendarDays, ChevronDown, ChevronLeft, ChevronRight, Clock3 } from 'lucide-react'
import {
  addDays,
  addMonths,
  format,
  getDaysInMonth,
  isSameMonth,
  parseISO,
  startOfMonth,
  startOfToday,
} from 'date-fns'
import { clockLabel, minutes } from '@/lib/diningTimes'

type Props = {
  kind: 'date' | 'time'
  value: string
  onChange: (value: string) => void
  dinnerOnly: boolean
}
const iso = (day: Date) => format(day, 'yyyy-MM-dd')

export function DiningPicker({ kind, value, onChange, dinnerOnly }: Props) {
  const id = useId()
  const [open, setOpen] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const isDate = kind === 'date'
  const label = isDate ? 'Date' : 'Preferred time'
  const display = isDate
    ? format(parseISO(value), 'EEE d MMM')
    : value
      ? clockLabel(minutes(value))
      : 'Any time'
  const Icon = isDate ? CalendarDays : Clock3

  function close() {
    setOpen(false)
    trigger.current?.focus({ preventScroll: true })
  }

  useEffect(() => {
    if (!open) return
    function outside(e: Event) {
      const node = e.target as Node
      if (!panel.current?.contains(node) && !trigger.current?.contains(node)) setOpen(false)
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('focusin', outside)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('focusin', outside)
    }
  }, [open])

  function choose(next: string) {
    onChange(next)
    close()
  }
  return (
    <>
      <button
        type="button"
        className="picker"
        aria-label={label + ', ' + display}
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        aria-haspopup="dialog"
        ref={trigger}
        onClick={() => setOpen(!open)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') {
            e.preventDefault()
            setOpen(true)
          }
          if (e.key === 'Escape') close()
        }}
      >
        <Icon size={17} />
        <span>{display}</span>
        {!isDate && <ChevronDown size={14} />}
      </button>
      {open && (
        <div
          id={id}
          role="dialog"
          aria-label={label}
          ref={panel}
          className={'picker-panel ' + kind + '-panel'}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              e.preventDefault()
              close()
            }
          }}
        >
          {isDate ? (
            <Calendar value={value} choose={choose} dinnerOnly={dinnerOnly} />
          ) : (
            <Clock value={value} choose={choose} dinnerOnly={dinnerOnly} />
          )}
        </div>
      )}
    </>
  )
}

type Choices = { value: string; choose: (next: string) => void; dinnerOnly: boolean }
function Calendar({ value, choose, dinnerOnly }: Choices) {
  const today = startOfToday()
  const [cursor, setCursor] = useState(() => new Date(Math.max(+today, +parseISO(value))))
  const month = startOfMonth(cursor)
  const first = (month.getDay() + 6) % 7
  const active = useRef<HTMLButtonElement>(null)
  const moveFocus = useRef(true)
  useLayoutEffect(() => {
    if (moveFocus.current) active.current?.focus({ preventScroll: true })
    moveFocus.current = false
  }, [cursor])
  function move(next: Date, focus = false) {
    moveFocus.current = focus
    setCursor(+next < +today ? today : next)
  }
  function keyboard(e: KeyboardEvent<HTMLButtonElement>, day: Date) {
    const weekday = (day.getDay() + 6) % 7
    const shifts: Record<string, number> = {
      ArrowLeft: -1,
      ArrowRight: 1,
      ArrowUp: -7,
      ArrowDown: 7,
      Home: -weekday,
      End: 6 - weekday,
    }
    if (e.key in shifts) move(addDays(day, shifts[e.key]), true)
    else if (e.key === 'PageUp' || e.key === 'PageDown')
      move(addMonths(day, e.key === 'PageUp' ? -1 : 1), true)
    else return
    e.preventDefault()
  }
  return (
    <>
      <div className="month-heading">
        <strong aria-live="polite">{format(month, 'MMMM yyyy')}</strong>
        <button
          type="button"
          aria-label="Previous month"
          disabled={isSameMonth(month, today)}
          onClick={() => {
            const previous = addMonths(cursor, -1)
            move(previous, isSameMonth(previous, today))
          }}
        >
          <ChevronLeft size={19} />
        </button>
        <button type="button" aria-label="Next month" onClick={() => move(addMonths(cursor, 1))}>
          <ChevronRight size={19} />
        </button>
      </div>
      <div className="month-grid">
        {['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map((d) => (
          <span key={d} aria-hidden>
            {d}
          </span>
        ))}
        {Array.from({ length: getDaysInMonth(month) }, (_, i) => {
          const day = addDays(month, i)
          const current = +day === +cursor
          return (
            <button
              key={iso(day)}
              type="button"
              style={i === 0 ? { gridColumnStart: first + 1 } : undefined}
              ref={current ? active : null}
              tabIndex={current ? 0 : -1}
              aria-label={format(day, 'EEEE d MMMM yyyy')}
              aria-pressed={iso(day) === value}
              aria-current={+day === +today ? 'date' : undefined}
              disabled={day < today}
              onKeyDown={(e) => keyboard(e, day)}
              onClick={() => choose(iso(day))}
            >
              {i + 1}
            </button>
          )
        })}
      </div>
      <div className="quick-days">
        <button type="button" onClick={() => choose(iso(today))}>
          {dinnerOnly ? 'Tonight' : 'Today'}
        </button>
        <button type="button" onClick={() => choose(iso(addDays(today, 1)))}>
          Tomorrow
        </button>
      </div>
    </>
  )
}

function Clock({ value, choose, dinnerOnly }: Choices) {
  const start = dinnerOnly ? 16 * 60 : 7 * 60
  const [cursor, setCursor] = useState(() => (value ? minutes(value) : 19 * 60))
  const hours = useRef<HTMLDivElement>(null)
  const active = useRef<HTMLButtonElement>(null)
  const first = useRef(true)
  useLayoutEffect(() => {
    const grid = hours.current
    const button = active.current
    if (!grid || !button) return
    button.focus({ preventScroll: true })
    if (first.current) grid.scrollTop = button.offsetTop - (grid.clientHeight - button.offsetHeight) / 2
    else if (button.offsetTop < grid.scrollTop) grid.scrollTop = button.offsetTop
    else if (button.offsetTop + button.offsetHeight > grid.scrollTop + grid.clientHeight)
      grid.scrollTop = button.offsetTop + button.offsetHeight - grid.clientHeight
    first.current = false
  }, [cursor])
  function keyboard(e: KeyboardEvent) {
    const shifts: Record<string, number> = {
      ArrowLeft: -15,
      ArrowRight: 15,
      ArrowUp: -60,
      ArrowDown: 60,
      PageUp: -240,
      PageDown: 240,
      Home: start - cursor,
      End: 1425 - cursor,
    }
    if (!(e.key in shifts)) return
    e.preventDefault()
    setCursor(Math.max(start, Math.min(1425, cursor + shifts[e.key])))
  }
  return (
    <>
      <button type="button" className="any-time" aria-pressed={!value} onClick={() => choose('')}>
        Any time
      </button>
      <div ref={hours} className="hour-grid" onKeyDown={keyboard}>
        {Array.from({ length: (1440 - start) / 15 }, (_, i) => {
          const at = start + 15 * i
          const time =
            String(Math.floor(at / 60)).padStart(2, '0') + ':' + String(at % 60).padStart(2, '0')
          return (
            <button
              type="button"
              key={time}
              ref={cursor === at ? active : null}
              aria-pressed={value === time}
              tabIndex={cursor === at ? 0 : -1}
              onClick={() => choose(time)}
            >
              {clockLabel(at)}
            </button>
          )
        })}
      </div>
    </>
  )
}
