import { test, expect, mock } from 'bun:test'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { RESTAURANTS, bookingAdvice, dinnerWalkIn, foodBudget } from '../app/const/restaurants'
import { dinnerServices } from '../hooks/useFilter'
import { GET } from '../app/api/getAvailability/route'

const date = '2026-12-18'
const venue = (name) => RESTAURANTS.find((r) => r.name === name)
const request = (id, n) =>
  GET(new Request(`http://localhost/api/getAvailability?venueId=${id}&date=${date}&numPeople=${n}`))

test('catalogue IDs are unique and every direct booking has contact details', async () => {
  expect(new Set(RESTAURANTS.map((r) => r.id)).size).toBe(RESTAURANTS.length)
  for (const r of RESTAURANTS) {
    if (!r.contactFrom) continue
    expect(r.email || r.phone).toBeTruthy()
    const data = await (await request(r.id, r.contactFrom)).json()
    expect(data.contact.group).toBe(r.group)
    expect(data.services).toEqual([])
  }
  expect((await request('unsupported', 4)).status).toBe(400)
  expect((await request('4052', '2.5')).status).toBe(400)
})

test('group rules respect weekday and party size', () => {
  expect(bookingAdvice(venue('Ada'), date, 7)).toBeUndefined()
  expect(bookingAdvice(venue('Ada'), date, 8)).toContain('$85')
  expect(bookingAdvice(venue('Onslow'), date, 13)).toContain('Call')
  expect(bookingAdvice(venue('Onslow'), '2026-12-20', 13)).toBeUndefined()
  expect(dinnerWalkIn(venue('Beau'), date, 6)).toBe(true)
  expect(dinnerWalkIn(venue('Beau'), date, 7)).toBe(false)
  expect(foodBudget(venue('Ooh-fa'), 7).total).toBe('$525')
  expect(foodBudget(venue('Ooh-fa'), 6).fixed).toBe(false)
})

test('dinner includes named rooms and group dining, and only evening slots for all-day services', () => {
  const times = [{ time: '2026-12-18T12:00:00' }, { time: '2026-12-18T18:00:00' }]
  const result = dinnerServices([
    { name: 'Group Dining', serviceType: 'Dinner', times: times.slice(1) },
    { name: 'Dining Room', serviceType: 'Evening', times: times.slice(1) },
    { name: 'Lunch', serviceType: 'Lunch', times },
    { name: 'A la carte', serviceType: 'AllDay', times },
  ])
  expect(result.map((r) => r.name)).toEqual(['Group Dining', 'Dining Room', 'A la carte'])
  expect(result[2].times).toEqual(times.slice(1))
})

test('group cards render prices and contact actions even without online slots', async () => {
  mock.module('../app/contexts/AvailabilityContext', () => ({
    useAvailability: () => ({
      date,
      numPeople: 8,
      results: [],
      favorites: [],
      searchTerm: '',
      dinnerOnly: true,
    }),
  }))
  const { AvailabilityResults } = await import('../components/Results')
  const html = renderToStaticMarkup(createElement(AvailabilityResults))
  expect(html.match(/<article/g)).toHaveLength(RESTAURANTS.length)
  expect(html).toContain('mailto:bookings@adarestaurant.co.nz?subject=Table%20for%208')
  expect(html).toContain('tel:+6492668368')
  expect(html).toContain('sms:+642109013352')
  expect(html).toContain('Set menu $85 pp')
  expect(html).toContain('NZ$680 before drinks')
})
