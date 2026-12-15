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
    expect(data.contact.groupUrl).toBe(r.groupUrl)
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
  expect(foodBudget(venue('Gemmayze Street'), 14).total).toBe('$1,540')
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
  let searchTerm = ''
  mock.module('../app/contexts/AvailabilityContext', () => ({
    useAvailability: () => ({
      date,
      numPeople: 8,
      results: [],
      favorites: [],
      searchTerm,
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
  expect(html).toContain('NZ$680')
  expect(html).toContain('8 guests · before drinks')
  searchTerm = 'somewhere missing'
  const empty = renderToStaticMarkup(createElement(AvailabilityResults)).replaceAll('&#x27;', "'")
  expect(empty).toContain("i don't have that one yet 😭")
  expect(empty).toContain('href="https://instagram.com/ab_raza"')
  expect(empty).toContain("get dinner w/ me</a> there and maybe i'll add it")
})

test('preferred dinner previews show the closest three distinct times in chronological order', async () => {
  const { timeSummary, clockLabel, minutes } = await import('../lib/diningTimes')
  const slot = (time, onlySharedTablesRemain = false) => ({ time, name: time, onlySharedTablesRemain })
  const services = [
    {
      name: 'Dinner',
      times: [slot('17:30'), slot('2026-12-18T19:00:00', true), slot('20:00'), slot('21:30')],
    },
    { name: 'Bar', times: [slot('19:00'), slot('18:45', true)] },
  ]
  const summary = timeSummary(services, '19:15', true)
  expect(summary.distance).toBe(15)
  expect(summary.preview.map((t) => t.time)).toEqual(['18:45', '19:00', '20:00'])
  expect(summary.preview[0].onlySharedTablesRemain).toBe(true)
  expect(summary.preview[1].onlySharedTablesRemain).toBe(false)
  expect(summary.more).toBe(2)
  expect(timeSummary(services, '', true).distance).toBe(0)
  expect(timeSummary(services, '', false).preview[0].time).toBe('17:30')
  expect(clockLabel(minutes('12:15'))).toBe('12:15pm')
})

test('booking links carry the search details supported by each venue', async () => {
  const { bookingLink } = await import('../lib/bookingLink')
  for (const v of RESTAURANTS) {
    const link = new URL(bookingLink(v, date, 4, date + 'T18:45:00'))
    if (v.id === 'gojo') {
      expect(link.href).toBe(v.url)
      continue
    }
    const size = { tablebuzz: 'covers', nowbookit: 'covers', sevenrooms: 'party_size', resdiary: 'partySize' }[v.provider]
    const time = v.provider === 'sevenrooms' ? 'start_time' : 'time'
    expect(link.searchParams.get(size)).toBe('4')
    expect(link.searchParams.get('date')).toBe(date)
    if (v.provider === 'tablebuzz') {
      expect(link.hostname).toBe('book.tablebuzz.com')
      expect(link.searchParams.get('restaurantId')).toBe(v.providerId)
      continue
    }
    expect(link.searchParams.get(time)).toBe('18:45')
    expect(new URL(bookingLink(v, date, 4, '')).searchParams.has(time)).toBe(false)
    if (v.provider === 'nowbookit') {
      expect(link.searchParams.get('accountid')).toMatch(/^[a-f0-9-]{36}$/)
      expect(link.searchParams.get('venueid')).toBe(v.id)
    } else expect(link.pathname).toContain(v.providerId)
  }
})

test('TableBuzz preserves Auckland dinner times across UTC offsets', async () => {
  const original = globalThis.fetch
  try {
    globalThis.fetch = async (url, options) => {
      expect(url).toBe('https://book.tablebuzz.com/api/availability/check')
      expect(JSON.parse(options.body)).toEqual({
        restaurantId: venue('Java').providerId, date, partySize: 2,
      })
      return Response.json({ data: { date, partySize: 2, times: [
        { time: date + 'T12:00:00+13:00' },
        { time: date + 'T18:45:00+13:00' },
        { time: '2026-12-19T18:30:00+13:00' },
      ] } })
    }
    const result = await (await request('java', 2)).json()
    expect(dinnerServices(result.services).flatMap(s => s.times.map(t => t.time))).toEqual(['18:45'])
  } finally {
    globalThis.fetch = original
  }
})
