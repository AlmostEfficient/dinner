import type {
  ExternalBookingAvailabilityResponse,
  MinimalBookingAvailabilityResponse,
} from '@/app/types/api'

export async function getNowBookItAvailability(
  id: string,
  date: string,
  people: number,
): Promise<MinimalBookingAvailabilityResponse> {
  const response = await fetch(
    `https://api.nowbookit.com/bookings/get-schedule/venue/${encodeURIComponent(id)}?date=${date}&numofpeople=${people}`,
    {
      headers: {
        Accept: 'application/json',
        Origin: 'https://bookings.nowbookit.com',
        Referer: 'https://bookings.nowbookit.com/',
        'X-NBI-Source': 'widget2',
        'X-NBI-CorrelationId': crypto.randomUUID(),
      },
      cache: 'no-store',
      signal: AbortSignal.timeout(8000),
    },
  )
  if (!response.ok) throw new Error(`Now Book It returned ${response.status}`)
  const data: ExternalBookingAvailabilityResponse = await response.json()
  if (!Array.isArray(data.services)) {
    if (data.isVenueOpen === false) return { services: [] }
    throw new Error('Missing Now Book It services')
  }
  const services = data.services.flatMap((service) => {
    if (service.online === false || (service.minPaxPerBooking ?? 0) > people) return []
    const times = (service.times ?? [])
      .filter(
        (slot) =>
          !slot.expired &&
          !slot.isBlockOut &&
          (!slot.sections?.length ||
            slot.sections.some((section) => section.sectionState && section.isSectionBlocked === false)),
      )
      .map(({ name, time, onlySharedTablesRemain }) => ({
        name,
        time,
        onlySharedTablesRemain,
        isBlockOut: false,
      }))
    return times.length ? [{ name: service.name, serviceType: service.serviceType, times }] : []
  })
  return { services }
}
