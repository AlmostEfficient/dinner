import { expect, mock, test, spyOn } from 'bun:test'
import { RESTAURANTS, bookingAdvice } from '../app/const/restaurants'
import { createAvailabilityLoader } from '../lib/clientAvailability'

const date = '2026-12-18'
const available = () => Response.json({ services: [{ name: 'Dinner', times: [] }] })

test('fresh searches prioritise favourites, skip contact-only venues and reuse empty and positive schedules immediately', async () => {
  const people = 12
  const live = RESTAURANTS.filter((r) => !bookingAdvice(r, date, people))
  const favorite = live.at(-1).id
  const request = mock(async (url) =>
    url.includes('venueId=' + favorite + '&') ? Response.json({ services: [] }) : available(),
  )
  const loader = createAvailabilityLoader(request)
  const update = mock(() => {})
  const first = loader.load(date, people, [favorite], update)
  const duplicate = loader.load(date, people, [favorite], update)
  expect(first).toBe(duplicate)
  await first
  expect(request).toHaveBeenCalledTimes(live.length)
  expect(request.mock.calls[0][0]).toContain('venueId=' + favorite + '&')
  expect(update.mock.calls[0][0]).toHaveLength(RESTAURANTS.length - live.length)
  const [results, loading] = update.mock.calls.at(-1)
  expect(results).toHaveLength(RESTAURANTS.length)
  expect(loading).toBe(false)
  expect(results[0].restaurantId).toBe(favorite)
  expect(results[0].services).toBeNull()
  update.mockClear()
  await loader.load(date, people, [favorite], update)
  expect(request).toHaveBeenCalledTimes(live.length)
  expect(update.mock.calls).toEqual([[results, false]])
})

test('cache expiry stays at five minutes, with independent dates and group sizes', async () => {
  const clock = spyOn(Date, 'now').mockReturnValue(1000)
  try {
    const request = mock(async () => available())
    const loader = createAvailabilityLoader(request)
    const search = (d, n) => loader.load(d, n, [], () => {})
    await search(date, 14)
    const count = request.mock.calls.length
    expect(count).toBeGreaterThan(0)
    clock.mockReturnValue(300999)
    await search(date, 14)
    expect(request).toHaveBeenCalledTimes(count)
    clock.mockReturnValue(301000)
    await search(date, 14)
    expect(request).toHaveBeenCalledTimes(2 * count)
    await search('2026-12-19', 14)
    expect(request).toHaveBeenCalledTimes(3 * count)
    await search(date, 15)
    expect(request.mock.calls.length).toBeGreaterThan(3 * count)
  } finally {
    clock.mockRestore()
  }
})

test('cancellation prevents pending or stale responses from fetching, publishing or populating the cache', async () => {
  const request = mock(async () => available())
  const loader = createAvailabilityLoader(request)
  const update = mock(() => {})
  const beforeStart = loader.load(date, 2, [], update)
  loader.cancel()
  await beforeStart
  expect(request).not.toHaveBeenCalled()
  const started = loader.load(date, 2, [], update)
  await Promise.resolve()
  expect(request).toHaveBeenCalledTimes(3)
  loader.cancel()
  await started
  expect(request.mock.calls[0][1].signal.aborted).toBe(true)
  expect(update).toHaveBeenCalledTimes(2)
  const retry = loader.load(date, 2, [], update)
  expect(update.mock.calls.at(-1)).toEqual([[], true])
  loader.cancel()
  await retry
})

test('failed venue retries without refetching successful results', async () => {
  const log = spyOn(console, 'error').mockImplementation(() => {})
  try {
    const request = mock(async () => available()).mockResolvedValueOnce(new Response(null, { status: 502 }))
    const loader = createAvailabilityLoader(request)
    const update = mock(() => {})
    await loader.load(date, 14, [], update)
    const calls = request.mock.calls.length
    expect(update.mock.calls.at(-1)[0].filter((r) => r.error)).toHaveLength(1)
    await loader.load(date, 14, [], update)
    expect(request).toHaveBeenCalledTimes(calls + 1)
    expect(request.mock.calls.at(-1)[0]).toBe(request.mock.calls[0][0])
    expect(update.mock.calls.at(-1)[0].filter((r) => r.error)).toHaveLength(0)
  } finally {
    log.mockRestore()
  }
})
