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

export function useAvailabilityFilter(
  availability: RestaurantDinnerAvailability[],
  searchTerm: string,
  dinnerOnly: boolean,
) {
  return useMemo(() => {
    const query = searchTerm.trim().toLowerCase()
    return availability
      .filter((r) => r.restaurantName.toLowerCase().includes(query))
      .map((r) => (dinnerOnly && r.services ? { ...r, services: dinnerServices(r.services) } : r))
  }, [availability, searchTerm, dinnerOnly])
}
