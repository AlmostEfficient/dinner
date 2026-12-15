import { RESTAURANTS, bookingAdvice, type Restaurant } from '@/app/const/restaurants'
import type { MinimalBookingAvailabilityResponse } from '@/app/types/api'
import type { RestaurantDinnerAvailability as Result } from '@/app/types/availability'

const CACHE_TTL_MS = 5 * 60 * 1000
const CACHE_LIMIT = 35 * RESTAURANTS.length // One full calendar for a single party size
const CONCURRENCY = 3

type Update = (results: Result[], loading: boolean) => void

// Each provider owns a separate cache and at most one active search.
export function createAvailabilityLoader(request = fetch) {
  const cache = new Map<string, { expires: number; result: Result }>()
  let active: { key: string; controller: AbortController; done: Promise<void> } | undefined

  function cancel() {
    active?.controller.abort()
    active = undefined
  }

  function load(date: string, people: number, favorites: string[], update: Update) {
    const key = `${date}/${people}`
    if (active?.key === key) return active.done
    cancel()

    const controller = new AbortController()
    const { signal } = controller
    const now = Date.now()
    for (const [id, entry] of cache) {
      if (entry.expires <= now) cache.delete(id)
    }

    const ordered = [...RESTAURANTS].sort(
      (a, b) => Number(favorites.includes(b.id)) - Number(favorites.includes(a.id)),
    )
    const results = new Map<string, Result>()
    const pending: Restaurant[] = []
    for (const venue of ordered) {
      const cached = cache.get(`${key}/${venue.id}`)
      if (bookingAdvice(venue, date, people)) {
        // The API returns no times for these groups. The card already has the contact details.
        results.set(venue.id, {
          restaurantId: venue.id,
          restaurantName: venue.name,
          services: null,
          error: null,
        })
      } else if (cached) {
        results.set(venue.id, cached.result)
      } else {
        pending.push(venue)
      }
    }

    function publish() {
      update(
        ordered.map((venue) => results.get(venue.id)).filter((r): r is Result => !!r),
        results.size < ordered.length,
      )
    }
    publish()
    if (!pending.length) return Promise.resolve()

    async function worker() {
      // Give immediate cleanup (including React's development remount) a chance to cancel.
      await Promise.resolve()
      while (!signal.aborted && pending.length) {
        const venue = pending.shift()!
        const result: Result = {
          restaurantId: venue.id,
          restaurantName: venue.name,
          services: null,
          error: null,
        }
        const expires = Date.now() + CACHE_TTL_MS
        try {
          const response = await request(
            `/api/getAvailability?venueId=${venue.id}&date=${date}&numPeople=${people}`,
            { signal },
          )
          if (!response.ok) throw new Error(`API Error ${response.status} for ${venue.name}`)
          const data: MinimalBookingAvailabilityResponse = await response.json()
          if (signal.aborted) return
          result.services = data.services?.length ? data.services : null
          if (cache.size >= CACHE_LIMIT) cache.delete(cache.keys().next().value!)
          cache.set(`${key}/${venue.id}`, { expires, result })
        } catch (error) {
          if (signal.aborted) return
          console.error(`Failed to fetch ${venue.name}:`, error)
          result.error = error instanceof Error ? error.message : 'Unknown fetch error'
        }
        results.set(venue.id, result)
        publish()
        // Keep the original spacing between live requests, never between cache hits.
        if (pending.length) await new Promise((resolve) => setTimeout(resolve, 30))
      }
    }

    const done = Promise.all(Array.from({ length: Math.min(CONCURRENCY, pending.length) }, worker))
      .then(() => {})
      .finally(() => {
        if (active?.controller === controller) active = undefined
      })
    active = { key, controller, done }
    return done
  }

  return { load, cancel }
}
