import type { MinimalService } from '@/app/types/api'

// Both providers send venue-local timestamps. Preserve the clock even when an offset is present.
export function localServices(date: string, timestamps: string[]) {
  const services: (MinimalService & { serviceType: string })[] = [
    { name: 'Lunch', serviceType: 'Lunch', times: [] },
    { name: 'Dinner', serviceType: 'Dinner', times: [] },
  ]
  for (const timestamp of timestamps) {
    if (typeof timestamp !== 'string') continue
    const match = /^(\d{4}-\d{2}-\d{2})T([01]\d|2[0-3]):([0-5]\d)/.exec(timestamp)
    if (!match || match[1] !== date) continue

    const hours = Number(match[2])
    const time = `${match[2]}:${match[3]}`
    const name = `${hours % 12 || 12}:${match[3]} ${hours >= 12 ? 'PM' : 'AM'}`
    const service = hours >= 17 ? services[1] : services[0]
    service.times.push({ name, time, isBlockOut: false, onlySharedTablesRemain: false })
  }
  return { services: services.filter((service) => service.times.length > 0) }
}
