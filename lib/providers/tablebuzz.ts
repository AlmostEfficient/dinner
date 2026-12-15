import type { MinimalBookingAvailabilityResponse } from '@/app/types/api'
import { localServices } from './localServices'

export async function getTableBuzzAvailability(
  restaurantId: string,
  date: string,
  people: number,
): Promise<MinimalBookingAvailabilityResponse> {
  const response = await fetch('https://book.tablebuzz.com/api/availability/check', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ restaurantId, date, partySize: people }),
    cache: 'no-store',
    signal: AbortSignal.timeout(8_000),
  })
  if (!response.ok) throw new Error(`TableBuzz returned ${response.status}`)
  const data = (await response.json())?.data
  if (data?.date !== date || data.partySize !== people || !Array.isArray(data.times)) {
    throw new Error('TableBuzz returned an invalid availability response')
  }
  return localServices(date, data.times.map((slot: { time: string }) => slot?.time))
}
