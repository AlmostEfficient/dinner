import type { MinimalService, MinimalTimeSlot } from '@/app/types/api'

// Providers return either local ISO timestamps or HH:mm clock times.
export function minutes(time: string) {
  const match = /(?:^|T)(\d{1,2}):(\d\d)/.exec(time)
  return match ? Number(match[1]) * 60 + Number(match[2]) : NaN
}

export function clockLabel(value: number) {
  const hour = Math.floor(value / 60)
  return `${hour % 12 || 12}:${String(value % 60).padStart(2, '0')}${hour < 12 ? 'am' : 'pm'}`
}

export function timeSummary(services: MinimalService[], preferred: string, dinnerOnly: boolean) {
  const slots = new Map<number, MinimalTimeSlot>()
  for (const service of services) {
    for (const slot of service.times) {
      const at = minutes(slot.time)
      if (!Number.isFinite(at)) continue
      // A shared-only warning applies only if every service at this time requires it.
      if (!slots.has(at) || !slot.onlySharedTablesRemain) slots.set(at, slot)
    }
  }
  const target = preferred ? minutes(preferred) : dinnerOnly ? 19 * 60 : undefined
  const distance = (at: number) => (target === undefined ? 0 : Math.abs(at - target))
  const times = [...slots.keys()].sort((a, b) => distance(a) - distance(b) || a - b)
  return {
    distance: preferred && times.length ? distance(times[0]) : 0,
    more: Math.max(0, times.length - 3),
    preview: times
      .slice(0, 3)
      .sort((a, b) => a - b)
      .map((at) => slots.get(at)!),
  }
}
