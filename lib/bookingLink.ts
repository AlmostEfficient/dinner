import type { Restaurant } from '@/app/const/restaurants'

export function bookingLink(venue: Restaurant, date: string, people: number, time: string) {
  let url: URL
  const size = String(people)
  const clock = time.match(/(?:^|T)(\d\d:\d\d)/)?.[1]
  switch (venue.provider) {
    case 'nowbookit':
      url = new URL('https://bookings.nowbookit.com/')
      url.searchParams.set('accountid', venue.accountId)
      url.searchParams.set('venueid', venue.id)
      url.searchParams.set('covers', size)
      break
    case 'tablebuzz':
      url = new URL('https://book.tablebuzz.com/reservations')
      url.searchParams.set('restaurantId', venue.providerId)
      url.searchParams.set('covers', size)
      url.searchParams.set('date', date)
      return url.href
    case 'resdiary':
      if (!venue.widgetId) return venue.url
      url = new URL(`https://booking.resdiary.com/widget/Standard/${venue.providerId}/${venue.widgetId}`)
      url.searchParams.set('partySize', size)
      break
    case 'sevenrooms':
      url = new URL(`https://www.sevenrooms.com/explore/${venue.providerId}/reservations/create/search/`)
      url.searchParams.set('party_size', size)
      break
  }
  url.searchParams.set('date', date)
  if (clock) url.searchParams.set(venue.provider === 'sevenrooms' ? 'start_time' : 'time', clock)
  return url.href
}
