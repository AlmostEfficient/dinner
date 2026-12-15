import type { MinimalBookingAvailabilityResponse, MinimalService } from '@/app/types/api'

type Shift = {
  is_closed: boolean
  times: {
    type: string
    time: string
    is_held: boolean
    is_exclusive: boolean
    public_description_title?: string
  }[]
}

export async function getSevenRoomsAvailability(
  slug: string,
  date: string,
  people: number,
): Promise<MinimalBookingAvailabilityResponse> {
  const params = new URLSearchParams({
    venue: slug,
    party_size: String(people),
    start_date: date,
    num_days: '1',
    channel: 'SEVENROOMS_WIDGET',
  })
  const response = await fetch(
    `https://www.sevenrooms.com/api-yoa/availability/widget/range?${params}`,
    {
      cache: 'no-store',
      signal: AbortSignal.timeout(8000),
    },
  )
  if (!response.ok) throw new Error(`SevenRooms returned ${response.status}`)
  const body = await response.json()
  const shifts: Shift[] = body.data?.availability?.[date]
  if (!Array.isArray(shifts)) throw new Error('Missing SevenRooms schedule')
  const services = new Map<string, MinimalService>()
  for (const shift of shifts) {
    if (shift.is_closed) continue
    for (const slot of shift.times) {
      if (slot.type !== 'book' || slot.is_held || slot.is_exclusive) continue
      const [hour, minutes] = slot.time.split(':')
      const h = Number(hour)
      const serviceType = h >= 17 ? 'Dinner' : 'Lunch'
      const name = [serviceType, slot.public_description_title].filter(Boolean).join(' · ')
      if (!services.has(name)) services.set(name, { name, serviceType, times: [] })
      const times = services.get(name)!.times
      const time = date + 'T' + slot.time + ':00'
      if (!times.some((t) => t.time === time))
        times.push({
          time,
          name: `${h % 12 || 12}:${minutes}${h >= 12 ? 'pm' : 'am'}`,
          isBlockOut: false,
          onlySharedTablesRemain: false,
        })
    }
  }
  return { services: [...services.values()] }
}
