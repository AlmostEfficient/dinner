import { NextRequest, NextResponse } from 'next/server'
import type * as types from '@/app/types/api'
import { RESTAURANTS, bookingAdvice, dinnerWalkIn } from '@/app/const/restaurants'
import { getNowBookItAvailability } from '@/lib/providers/nowbookit'
import { getResDiaryAvailability } from '@/lib/providers/resdiary'
import { getTableBuzzAvailability } from '@/lib/providers/tablebuzz'
import { getSevenRoomsAvailability } from '@/lib/providers/sevenrooms'

// Define mock data
const mockAvailabilityData: types.MinimalBookingAvailabilityResponse = {
  services: [
    {
      name: 'Mock Dinner Service',
      times: [
        { name: '6:00 PM', time: '18:00', isBlockOut: false, onlySharedTablesRemain: false },
        { name: '6:30 PM', time: '18:30', isBlockOut: false, onlySharedTablesRemain: false },
        { name: '7:00 PM', time: '19:00', isBlockOut: false, onlySharedTablesRemain: true },
      ],
    },
    {
      name: 'Mock Late Night',
      times: [
        { name: '9:00 PM', time: '21:00', isBlockOut: false, onlySharedTablesRemain: false },
        { name: '9:30 PM', time: '21:30', isBlockOut: false, onlySharedTablesRemain: false },
      ],
    },
  ],
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const restaurant = RESTAURANTS.find((r) => r.id === searchParams.get('venueId'))
  const date = searchParams.get('date') ?? ''
  const people = Number(searchParams.get('numPeople'))
  if (
    !restaurant ||
    !Number.isSafeInteger(people) ||
    people < 1 ||
    !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
    isNaN(Date.parse(date)) ||
    new Date(date).toISOString().slice(0, 10) !== date
  ) {
    return NextResponse.json(
      { error: 'Use a supported venue ID, a valid YYYY-MM-DD date and a positive whole party size.' },
      { status: 400 },
    )
  }
  const advice = bookingAdvice(restaurant, date, people)
  if (advice) {
    const { email, phone, groupUrl } = restaurant
    return NextResponse.json({ services: [], contact: { group: advice, email, phone, groupUrl } })
  }
  if (process.env.MOCK_API_ENABLED === 'true') return NextResponse.json(mockAvailabilityData)

  try {
    switch (restaurant.provider) {
      case 'nowbookit': {
        const result = await getNowBookItAvailability(restaurant.id, date, people)
        if (dinnerWalkIn(restaurant, date, people)) {
          result.services = result.services.filter(
            (s) => !['Dinner', 'Evening'].includes(s.serviceType ?? ''),
          )
          return NextResponse.json({ ...result, dinnerWalkIn: true })
        }
        return NextResponse.json(result)
      }
      case 'sevenrooms':
        return NextResponse.json(await getSevenRoomsAvailability(restaurant.providerId, date, people))
      case 'tablebuzz':
        return NextResponse.json(await getTableBuzzAvailability(restaurant.providerId, date, people))
      case 'resdiary':
        return NextResponse.json(await getResDiaryAvailability(date, people, restaurant.providerId))
    }
  } catch (error) {
    console.error('Availability check failed', restaurant.name, error)
    return NextResponse.json({ error: 'Could not check live availability.' }, { status: 502 })
  }
}
