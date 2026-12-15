'use client'

import { createContext, useContext, ReactNode, useState, useEffect, useCallback } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { parseISO, isValid as isValidDateFns, format as formatDate, getDay } from 'date-fns'
import { RestaurantDinnerAvailability } from '@/app/types/availability'
import { createAvailabilityLoader } from '@/lib/clientAvailability'
import { getNextSaturday } from '@/lib/utils'
import { getCookie, setCookie } from 'cookies-next'

const COOKIE_NAME = 'favoriteRestaurants'

const getFavoritesFromCookie = (): string[] => {
  try {
    const favoritesCookie = getCookie(COOKIE_NAME)
    return favoritesCookie && typeof favoritesCookie === 'string' ? JSON.parse(favoritesCookie) : []
  } catch (error) {
    console.error('Error reading favorites from cookie in context:', error)
    return []
  }
}

interface AvailabilityContextType {
  searchTerm: string
  setSearchTerm: (term: string) => void
  date: string
  setDate: (date: string) => void
  numPeople: number
  setNumPeople: (num: number) => void
  preferredTime: string
  setPreferredTime: (time: string) => void
  dinnerOnly: boolean
  setDinnerOnly: (isDinner: boolean) => void
  isLoading: boolean
  error: string | null
  results: RestaurantDinnerAvailability[]
  fetchAvailability: () => Promise<void>
  favorites: string[]
  toggleFavorite: (restaurantId: string) => void
}

const AvailabilityContext = createContext<AvailabilityContextType | null>(null)

export function AvailabilityProvider({ children }: { children: ReactNode }) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const pathname = usePathname()

  const weekdaySlugs: Record<string, number> = {
    sunday: 0,
    monday: 1,
    tuesday: 2,
    wednesday: 3,
    thursday: 4,
    friday: 5,
    saturday: 6,
  }

  const computeNextWeekday = (targetDay: number) => {
    const today = new Date()
    const todayDay = getDay(today)
    let delta = (targetDay - todayDay + 7) % 7
    if (delta === 0) delta = 7 // never today; always the next occurrence
    const next = new Date(today)
    next.setDate(today.getDate() + delta)
    return formatDate(next, 'yyyy-MM-dd')
  }

  const getInitialDateFromUrl = () => {
    const slug = pathname?.slice(1).toLowerCase()
    if (!searchParams.has('date') && slug && weekdaySlugs[slug] !== undefined) {
      return computeNextWeekday(weekdaySlugs[slug])
    }

    const queryDate = searchParams.get('date')
    if (queryDate && /^\d{4}-\d{2}-\d{2}$/.test(queryDate)) {
      const parsed = parseISO(queryDate)
      if (isValidDateFns(parsed)) {
        return queryDate
      }
    }
    return getNextSaturday()
  }

  const [searchTerm, setSearchTerm] = useState('')
  const [date, setDate] = useState(getInitialDateFromUrl)
  const [numPeople, setNumPeople] = useState(() => {
    const param = searchParams.get('numPeople')
    const parsed = param ? parseInt(param, 10) : NaN
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 2
  })
  const [debouncedNumPeople, setDebouncedNumPeople] = useState(numPeople)
  const [dinnerOnly, setDinnerOnly] = useState(searchParams.get('meal') !== 'all')
  const [preferredTime, setPreferredTime] = useState(() => {
    const time = searchParams.get('time') ?? ''
    return /^(0[7-9]|1[0-9]|2[0-3]):(00|15|30|45)$/.test(time) && (!dinnerOnly || time >= '16:00')
      ? time
      : ''
  })
  const [loadedKey, setLoadedKey] = useState('')
  const [results, setResults] = useState<RestaurantDinnerAvailability[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [loader] = useState(createAvailabilityLoader)

  useEffect(() => loader.cancel, [loader])

  useEffect(() => {
    const slug = pathname?.slice(1).toLowerCase()
    const isWeekdaySlug = !!slug && weekdaySlugs[slug] !== undefined
    const slugDate = isWeekdaySlug ? computeNextWeekday(weekdaySlugs[slug]) : null

    const params = new URLSearchParams()
    const includeDate = !isWeekdaySlug || (slugDate && slugDate !== date)
    const includeNum = numPeople !== 2

    if (includeDate) params.set('date', date)
    if (includeNum) params.set('numPeople', numPeople.toString())

    if (preferredTime) params.set('time', preferredTime)
    if (!dinnerOnly) params.set('meal', 'all')
    const search = params.toString()
    router.replace(search ? `${pathname}?${search}` : pathname, { scroll: false })
  }, [date, numPeople, pathname, router, preferredTime, dinnerOnly])

  useEffect(() => {
    const t = setTimeout(() => setDebouncedNumPeople(numPeople), 250)
    return () => clearTimeout(t)
  }, [numPeople])

  const [favorites, setFavorites] = useState<string[]>(() => getFavoritesFromCookie())

  const toggleFavorite = useCallback((restaurantId: string) => {
    setFavorites((prev) => {
      const next = prev.includes(restaurantId)
        ? prev.filter((id) => id !== restaurantId)
        : [...prev, restaurantId]
      setCookie(COOKIE_NAME, JSON.stringify(next))
      return next
    })
  }, [])

  const fetchAvailability = async () => {
    setError(null)
    const currentFavorites = getFavoritesFromCookie()
    setFavorites(currentFavorites)

    try {
      await loader.load(date, numPeople, currentFavorites, (ordered, loading) => {
        setLoadedKey(date + '/' + numPeople)
        setResults(ordered)
        setIsLoading(loading)
      })
    } catch (err) {
      console.error('An unexpected error occurred during fetchAvailability:', err)
      setError('An unexpected error occurred while fetching availability.')
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchAvailability()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [date, debouncedNumPeople])

  return (
    <AvailabilityContext.Provider
      value={{
        searchTerm,
        setSearchTerm,
        date,
        setDate,
        numPeople,
        setNumPeople,
        preferredTime,
        setPreferredTime,
        dinnerOnly,
        setDinnerOnly,
        isLoading: isLoading || loadedKey !== date + '/' + numPeople,
        error,
        results: loadedKey === date + '/' + numPeople ? results : [],
        fetchAvailability,
        favorites,
        toggleFavorite,
      }}
    >
      {children}
    </AvailabilityContext.Provider>
  )
}

export function useAvailability() {
  const context = useContext(AvailabilityContext)
  if (!context) {
    throw new Error('useAvailability must be used within an AvailabilityProvider')
  }
  return context
}
