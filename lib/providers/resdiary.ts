import { localServices } from './localServices'
import type { MinimalBookingAvailabilityResponse } from '@/app/types/api'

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

  return localServices(
    date,
    data.TimeSlots.filter((slot) => slot?.HasStandardAvailability === true).map((slot) => slot.TimeSlot),
  )
}
