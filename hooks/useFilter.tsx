import { useMemo } from 'react'
import type { RestaurantDinnerAvailability } from '@/app/types/availability'
import type { MinimalService } from '@/app/types/api'

export function dinnerServices(services: MinimalService[]) {
  return services.flatMap((service) => {
    // All-day services can include both lunch and dinner under the same name.
    if (service.serviceType === 'AllDay') {
      const times = service.times.filter((slot) => {
        const hour = /(?:^|T)(\d{1,2}):/.exec(slot.time)?.[1]
        return hour && Number(hour) >= 17
      })
      return times.length ? [{ ...service, times }] : []
    }
    return /dinner|evening/i.test(service.serviceType || service.name) ? [service] : []
  })
}

// Results are immutable after publication. Retain their filtered versions only
// as long as the original result is still in use or in the search cache.
const dinners = new WeakMap<RestaurantDinnerAvailability, RestaurantDinnerAvailability>()

function dinnerResult(result: RestaurantDinnerAvailability) {
  if (!result.services) return result
  const cached = dinners.get(result)
  if (cached) return cached
  const filtered = { ...result, services: dinnerServices(result.services) }
  dinners.set(result, filtered)
  return filtered
}

export function useAvailabilityFilter(
  availability: RestaurantDinnerAvailability[],
  searchTerm: string,
  dinnerOnly: boolean,
) {
  return useMemo(() => {
    const query = searchTerm.trim().toLowerCase()
    return availability
      .filter((r) => r.restaurantName.toLowerCase().includes(query))
      .map((r) => (dinnerOnly ? dinnerResult(r) : r))
  }, [availability, searchTerm, dinnerOnly])
}
