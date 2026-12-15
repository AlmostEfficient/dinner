import type { MinimalBookingAvailabilityResponse, MinimalService } from '@/app/types/api'

type ResDiarySlot = {
  TimeSlot: string
  HasStandardAvailability: boolean
}

export async function getResDiaryAvailability(
  date: string,
  people: number,
  micrositeName = 'AdaRestaurant',
): Promise<MinimalBookingAvailabilityResponse> {
  const url = new URL(
    `https://booking.resdiary.com/api/Restaurant/${encodeURIComponent(micrositeName)}/AvailabilitySearch`,
  )
  url.search = new URLSearchParams({
    date,
    covers: String(people),
    channelCode: 'ONLINE',
    areaId: '0',
    availabilityType: 'Reservation',
  }).toString()

  const response = await fetch(url, {
    headers: { Accept: 'application/json' },
    cache: 'no-store',
    signal: AbortSignal.timeout(8_000),
  })
  if (!response.ok) {
    throw new Error(`ResDiary availability request failed (${response.status})`)
  }

  const data = (await response.json()) as { TimeSlots?: ResDiarySlot[] } | null
  if (!Array.isArray(data?.TimeSlots)) {
    throw new Error('ResDiary returned an invalid availability response')
  }

  const services: (MinimalService & { serviceType: string })[] = [
    { name: 'Lunch', serviceType: 'Lunch', times: [] },
    { name: 'Dinner', serviceType: 'Dinner', times: [] },
  ]
  for (const slot of data.TimeSlots) {
    if (slot?.HasStandardAvailability !== true || typeof slot.TimeSlot !== 'string') continue

    // ResDiary sends venue-local times without an offset.
    const match = /^(\d{4}-\d{2}-\d{2})T([01]\d|2[0-3]):([0-5]\d)/.exec(slot.TimeSlot)
    if (!match || match[1] !== date) continue

    const hours = Number(match[2])
    const time = `${match[2]}:${match[3]}`
    const name = `${hours % 12 || 12}:${match[3]} ${hours >= 12 ? 'PM' : 'AM'}`
    const service = hours >= 17 ? services[1] : services[0]
    service.times.push({ name, time, isBlockOut: false, onlySharedTablesRemain: false })
  }
  return { services: services.filter((service) => service.times.length > 0) }
}
