import { getTableBuzzAvailability } from '../lib/providers/tablebuzz'
import { getNowBookItAvailability } from '../lib/providers/nowbookit'
import { getResDiaryAvailability } from '../lib/providers/resdiary'
import { getSevenRoomsAvailability } from '../lib/providers/sevenrooms'

type BookingCandidate =
  | { provider: 'nowbookit'; id: string; url: string }
  | { provider: 'resdiary'; id: string; themeId: string; url: string }
  | { provider: 'tablebuzz'; id: string; url: string }
  | { provider: 'sevenrooms'; id: string; url: string }

function identifyBookingUrl(url: URL): BookingCandidate | undefined {
  const host = url.hostname.toLowerCase()
  const segments = url.pathname.split('/').filter(Boolean)
  const path = segments.map((part) => part.toLowerCase())

  if (['book.nowbookit.com', 'bookings.nowbookit.com', 'api.nowbookit.com'].includes(host)) {
    if (url.searchParams.get('giftcards') === 'true') return
    const id =
      [...url.searchParams].find(([key]) => key.toLowerCase() === 'venueid')?.[1] ??
      (path[2] === 'venue' ? segments[3] : undefined)
    if (id && /^\d+$/.test(id)) return { provider: 'nowbookit', id, url: url.href }
  }

  if (/^booking(?:-[a-z]+)?\.resdiary\.com$/.test(host) && path[0] === 'widget') {
    const [, , id, themeId] = segments
    if (/^[\w-]+$/.test(id ?? '') && /^\d+$/.test(themeId ?? '')) {
      return { provider: 'resdiary', id, themeId, url: url.href }
    }
  }

  if (host === 'book.tablebuzz.com' && path[0] === 'reservations') {
    const id = url.searchParams.get('restaurantId')
    if (id && /^[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}$/i.test(id)) {
      return { provider: 'tablebuzz', id, url: url.href }
    }
  }

  if (host === 'sevenrooms.com' || host === 'www.sevenrooms.com') {
    const id =
      path[0] === 'explore' && path[2] === 'reservations'
        ? segments[1]
        : path[0] === 'reservations'
          ? segments[1]
          : path[0] === 'reserve'
            ? segments[1]
            : undefined
    if (id && /^[\w-]+$/.test(id)) return { provider: 'sevenrooms', id, url: url.href }
  }
}

async function detectBookingPage(input: string, followLinks = true): Promise<BookingCandidate[]> {
  const page = new URL(input)
  if (!['https:', 'http:'].includes(page.protocol)) {
    throw new Error('Use an HTTP or HTTPS booking page')
  }

  const directCandidate = identifyBookingUrl(page)
  if (directCandidate) return [directCandidate]

  const response = await fetch(page, { signal: AbortSignal.timeout(10_000) })
  if (!response.ok) throw new Error(`Booking page returned HTTP ${response.status}`)

  const redirectedCandidate = identifyBookingUrl(new URL(response.url))
  if (redirectedCandidate) return [redirectedCandidate]

  const html = (await response.text())
    .replace(/&amp;|&#38;|\\u0026/gi, '&')
    .replace(/&quot;|&#34;|&#x22;|\\u0022/gi, '"')
    .replace(/\\\//g, '/')
  const discovered = new Map<string, BookingCandidate>()
  for (const [link] of html.matchAll(/(?:https?:)?\/\/[^"'<>\`\s]+/gi)) {
    const url = URL.canParse(link, response.url) ? new URL(link, response.url) : undefined
    const candidate = url && identifyBookingUrl(url)
    if (candidate) {
      const key = `${candidate.provider}:${candidate.id}`
      if (!discovered.has(key)) discovered.set(key, candidate)
    }
  }
  if (html.includes('book.tablebuzz.com')) {
    for (const [, id] of html.matchAll(/data-restaurant-id=["']([a-f0-9-]+)["']/gi)) {
      const candidate = identifyBookingUrl(new URL(`https://book.tablebuzz.com/reservations?restaurantId=${id}`))
      if (candidate) discovered.set(`tablebuzz:${candidate.id}`, candidate)
    }
  }
  // Older ResHub embeds redirect to TableBuzz using a venue name.
  if (!discovered.size && html.includes('book.reshub.co.nz')) {
    const id = html.match(/data-restaurant=["']([\w-]+)["']/i)?.[1]
    if (id) {
      const res = await fetch(`https://book.reshub.co.nz/?est=${id}`, { signal: AbortSignal.timeout(8_000) })
      const candidate = identifyBookingUrl(new URL(res.url))
      if (candidate) return [candidate]
    }
  }
  // Some venues have a booking landing page before the actual widget.
  if (!discovered.size && followLinks) {
    const links = new Set<string>()
    for (const [, href] of html.matchAll(/href=["']([^"']+)["']/gi)) {
      if (!URL.canParse(href, response.url)) continue
      const next = new URL(href, response.url)
      if (
        next.origin === page.origin &&
        next.pathname !== page.pathname &&
        /^\/(book(ings?)?|reservations?|reserve)([-/]|$)/i.test(next.pathname)
      ) {
        links.add(next.origin + next.pathname)
      }
      if (links.size === 3) break
    }
    for (const link of links) {
      const candidates = await detectBookingPage(link, false).catch(() => [])
      if (candidates.length) return candidates
    }
  }
  return [...discovered.values()]
}

async function verifyCandidate(candidate: BookingCandidate, date: string) {
  try {
    const result =
      candidate.provider === 'nowbookit'
        ? await getNowBookItAvailability(candidate.id, date, 2)
        : candidate.provider === 'resdiary'
          ? await getResDiaryAvailability(date, 2, candidate.id)
          : candidate.provider === 'tablebuzz'
            ? await getTableBuzzAvailability(candidate.id, date, 2)
            : await getSevenRoomsAvailability(candidate.id, date, 2)
    return {
      ...candidate,
      verified: true,
      availableTimes: result.services.flatMap((s) => s.times).length,
    }
  } catch (error) {
    return {
      ...candidate,
      verified: false,
      error: error instanceof Error ? error.message : String(error),
    }
  }
}

const args = process.argv.slice(2)
const verifyArgs = args.filter((argument) => argument.startsWith('--verify='))
const date = verifyArgs[0]?.slice('--verify='.length)
const urls = args.filter((argument) => !argument.startsWith('--'))
if (
  !urls.length ||
  verifyArgs.length > 1 ||
  args.length !== urls.length + verifyArgs.length ||
  (date !== undefined &&
    (!/^\d{4}-\d{2}-\d{2}$/.test(date) ||
      isNaN(Date.parse(date)) ||
      new Date(date).toISOString().slice(0, 10) !== date))
) {
  console.error(
    'Usage: bun scripts/detect-booking.ts [--verify=YYYY-MM-DD] <booking-url> [<booking-url> ...]',
  )
  process.exit(1)
}

const results = await Promise.all(
  urls.map(async (page) => {
    try {
      const candidates = await detectBookingPage(page)
      return {
        page,
        candidates: date
          ? await Promise.all(candidates.map((c) => verifyCandidate(c, date)))
          : candidates,
      }
    } catch (error) {
      process.exitCode = 1
      return { page, error: error instanceof Error ? error.message : String(error) }
    }
  }),
)
console.log(JSON.stringify(results, null, 2))

export {}
