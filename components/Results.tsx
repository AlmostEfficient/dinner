'use client'

import { bookingLink } from '@/lib/bookingLink'
import { memo, useMemo, useState, useEffect, useRef } from 'react'
import { timeSummary, clockLabel, minutes } from '@/lib/diningTimes'
import type { MinimalService, MinimalTimeSlot } from '@/app/types/api'
import type { RestaurantDinnerAvailability } from '@/app/types/availability'
import { useAvailability } from '@/app/contexts/AvailabilityContext'
import { useAvailabilityFilter } from '@/hooks/useFilter'
import {
  RESTAURANTS,
  bookingAdvice,
  dinnerWalkIn,
  foodBudget,
  priceTier,
  type Restaurant,
} from '@/app/const/restaurants'
import { ArrowUpRight, ChevronDown, Heart, Mail, Phone, MessageSquare } from 'lucide-react'
import { format, isToday, parseISO } from 'date-fns'

function Contacts({
  venue,
  date,
  people,
  time,
}: {
  venue: Restaurant
  date: string
  people: number
  time: string
}) {
  const subject = encodeURIComponent(
    `Table for ${people} on ${format(parseISO(date), 'd MMMM yyyy')}${time ? ' around ' + clockLabel(minutes(time)) : ''}`,
  )
  const sms = venue.id === '2091'
  const Icon = sms ? MessageSquare : Phone
  return (
    <div className="contact-actions flex flex-wrap gap-2 text-sm font-medium">
      {venue.groupUrl && people >= (venue.contactFrom ?? 1) && (
        <a
          className="inline-flex items-center gap-1.5 rounded-lg bg-foreground px-3 py-2 text-background"
          href={venue.groupUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          Group request <ArrowUpRight size={15} />
        </a>
      )}
      {venue.email && (
        <a
          className="inline-flex items-center gap-1.5 rounded-lg bg-foreground px-3 py-2 text-background"
          href={`mailto:${venue.email}?subject=${subject}`}
        >
          <Mail size={15} />
          Email
        </a>
      )}
      {venue.phone && (
        <a
          className="inline-flex items-center gap-1.5 rounded-lg bg-foreground px-3 py-2 text-background"
          href={`${sms ? 'sms' : 'tel'}:${venue.phone.replace(/^0/, '+64').replaceAll(' ', '')}`}
        >
          <Icon size={15} />
          {sms ? 'Text' : 'Call'} {venue.phone}
        </a>
      )}
    </div>
  )
}

export function AvailabilityResults() {
  const {
    isLoading,
    error,
    results,
    date,
    numPeople,
    dinnerOnly,
    preferredTime = '',
    searchTerm,
    favorites,
    toggleFavorite,
  } = useAvailability()
  const filtered = useAvailabilityFilter(results, searchTerm, dinnerOnly)
  // Preserve card props as other venues finish loading.
  const summarize = useMemo(() => {
    const cache = new WeakMap<RestaurantDinnerAvailability, ReturnType<typeof timeSummary>>()
    return (result: RestaurantDinnerAvailability) => {
      const cached = cache.get(result)
      if (cached) return cached
      const summary = timeSummary(result.services ?? [], preferredTime, dinnerOnly)
      cache.set(result, summary)
      return summary
    }
  }, [preferredTime, dinnerOnly])
  const summaries = useMemo(
    () =>
      new Map(
        filtered.map((r) => [
          r.restaurantId,
          {
            result: r,
            summary: summarize(r),
          },
        ]),
      ),
    [filtered, summarize],
  )
  const matches = RESTAURANTS.filter((v) =>
    v.name.toLowerCase().includes(searchTerm.trim().toLowerCase()),
  ).map((venue) => {
    const entry = summaries.get(venue.id)
    const favorite = favorites.includes(venue.id)
    const available = !!entry?.summary.preview.length
    const direct = bookingAdvice(venue, date, numPeople) || dinnerWalkIn(venue, date, numPeople)
    const rank = available ? 0 : direct ? 1 : 2
    return { venue, favorite, rank, distance: entry?.summary.distance ?? 0, ...entry }
  })
  // Keep the initial order until the full ranking is known. Once someone starts
  // reading, let them choose when to apply the final ranking.
  const list = useRef<HTMLDivElement>(null)
  const query = [date, numPeople, dinnerOnly, preferredTime, searchTerm].join('/')
  const [reading, setReading] = useState<string | null>(null)
  useEffect(() => setReading(null), [query])
  useEffect(() => {
    if (!isLoading) return
    function scrolling() {
      if ((list.current?.getBoundingClientRect().top ?? Infinity) < 130) setReading(query)
    }
    window.addEventListener('scroll', scrolling, { passive: true })
    return () => window.removeEventListener('scroll', scrolling)
  }, [query, isLoading])
  const hold = reading === query
  function keepOrder() {
    if (isLoading) setReading(query)
  }
  matches.sort((a, b) => {
    const favouriteOrder = Number(b.favorite) - Number(a.favorite)
    if (isLoading || hold) return favouriteOrder
    if (!preferredTime && favouriteOrder) return favouriteOrder
    return a.rank - b.rank || a.distance - b.distance || favouriteOrder
  })
  if (error) return <p role="alert">{error}</p>
  if (!matches.length) {
    return (
      <section className="py-8 text-center" role="status">
        <h2 className="mb-4 text-2xl font-semibold">i don't have that one yet 😭</h2>
        <p className="text-muted-foreground">
          <a href="https://instagram.com/ab_raza" className="underline">get dinner w/ me</a>{' '}
          there and maybe i'll add it
        </p>
      </section>
    )
  }
  const parsedDate = parseISO(date)
  return (
    <section aria-busy={isLoading}>
      <h2 className="flex items-center justify-between gap-2 py-2 text-sm font-semibold">
        <span>
          {dinnerOnly ? 'dinner' : 'food'} for {numPeople},{' '}
          {isToday(parsedDate)
            ? `today, ${format(parsedDate, 'EEEE, MMMM d')}`
            : format(parsedDate, 'EEEE, MMMM d').toLowerCase()}
        </span>
        <span className="text-xs font-medium text-muted-foreground" role="status">
          {isLoading ? (
            'lemme see...'
          ) : hold ? (
            <button
              type="button"
              className="text-primary underline underline-offset-2 cursor-pointer"
              onClick={() => setReading(null)}
            >
              {preferredTime ? 'Sort by closest time' : 'Show available first'}
            </button>
          ) : preferredTime && matches.some((m) => m.rank === 0) ? (
            'Closest to ' + clockLabel(minutes(preferredTime))
          ) : (
            ''
          )}
        </span>
      </h2>
      <div
        ref={list}
        onPointerMove={keepOrder}
        onFocusCapture={keepOrder}
        onPointerDownCapture={keepOrder}
        className="grid items-start gap-x-8 md:grid-cols-2"
      >
        {matches.map(({ venue, result, summary, favorite }) => (
          <RestaurantCard
            key={venue.id}
            venue={venue}
            result={result}
            summary={summary}
            favorite={favorite}
            toggleFavorite={toggleFavorite}
            preferredTime={preferredTime}
            date={date}
            numPeople={numPeople}
            dinnerOnly={dinnerOnly}
            isLoading={isLoading && !result}
          />
        ))}
      </div>
    </section>
  )
}

type RestaurantCardProps = {
  venue: Restaurant
  result?: RestaurantDinnerAvailability
  summary?: ReturnType<typeof timeSummary>
  favorite: boolean
  toggleFavorite: (id: string) => void
  date: string
  preferredTime: string
  numPeople: number
  dinnerOnly: boolean
  isLoading: boolean
}

function Times({
  venue,
  date,
  people,
  services,
  summary,
}: {
  venue: Restaurant
  date: string
  people: number
  services: MinimalService[]
  summary: ReturnType<typeof timeSummary>
}) {
  const { more, preview } = summary
  const expand = more > 0 || services.length > 1
  const links = (slots: MinimalTimeSlot[]) =>
    slots.map((slot) => (
      <a
        key={slot.time}
        href={bookingLink(venue, date, people, slot.time)}
        target="_blank"
        rel="noopener noreferrer"
        className="time-slot"
        aria-label={`${slot.name}${slot.onlySharedTablesRemain ? ', shared table only' : ''} · Open ${venue.name} booking page`}
      >
        {clockLabel(minutes(slot.time))}
        {slot.onlySharedTablesRemain ? '*' : ''}
      </a>
    ))
  return (
    <div className="times">
      <div className="time-preview">{links(preview)}</div>
      {expand && (
        <details className="time-list">
          <summary aria-label={`All times and menus for ${venue.name}`}>
            <span>{more ? '+' + more : 'All'}</span>
            <ChevronDown size={14} />
          </summary>
          <div className="space-y-3 pt-3">
            {services.map((service) => (
              <div key={service.name}>
                <h4 className="mb-1.5 text-sm font-semibold">{service.name}</h4>
                <div className="grid grid-cols-3 gap-1.5">{links(service.times)}</div>
              </div>
            ))}
            {services.some((s) => s.times.some((t) => t.onlySharedTablesRemain)) &&
              !preview.some((t) => t.onlySharedTablesRemain) && (
                <p className="text-xs">* Shared tables only</p>
              )}
          </div>
        </details>
      )}
      {!expand && !/^(dinner|lunch|breakfast)$/i.test(services[0].name) && (
        <p className="mt-1.5 text-xs text-muted-foreground">{services[0].name}</p>
      )}
      {preview.some((t) => t.onlySharedTablesRemain) && (
        <p className="mt-1 text-xs">* Shared tables only</p>
      )}
    </div>
  )
}

const RestaurantCard = memo(function RestaurantCard({
  venue,
  result,
  summary,
  favorite,
  toggleFavorite,
  preferredTime,
  date,
  numPeople,
  dinnerOnly,
  isLoading,
}: RestaurantCardProps) {
  const budget = foodBudget(venue, numPeople)
  const advice = bookingAdvice(venue, date, numPeople)
  const showContact = !!advice || !!(venue.contactFrom && numPeople >= venue.contactFrom)
  const walkIn = dinnerWalkIn(venue, date, numPeople)
  const group = showContact || budget.fixed || numPeople >= 6
  const destination =
    advice || (walkIn && dinnerOnly) ? venue.url : bookingLink(venue, date, numPeople, preferredTime)
  const contacts = <Contacts time={preferredTime} venue={venue} date={date} people={numPeople} />
  const hasTimes = !!summary?.preview.length
  return (
    <article className="border-t border-foreground/15 py-4">
      <header className="flex items-start justify-between gap-2">
        <div>
          <h3 className="text-[21px] leading-tight font-bold tracking-tight">
            <a href={destination} target="_blank" rel="noopener noreferrer" className="hover:underline">
              {venue.name} <ArrowUpRight className="inline align-baseline text-primary" size={16} />
            </a>
          </h3>
          <div className="mt-1 flex flex-wrap items-baseline gap-x-2 text-sm text-muted-foreground tabular-nums">
            <span>{venue.area}</span>
            <span aria-hidden>·</span>
            <span className="font-medium">{priceTier(budget)}</span>
            <span className={budget.fixed ? 'font-semibold text-foreground' : ''}>
              {budget.fixed ? 'Set menu ' : '~'}
              {budget.perHead} pp
            </span>
          </div>
        </div>
        <button
          type="button"
          className="cursor-pointer p-2 -mt-1.5 -mr-2"
          aria-pressed={favorite}
          aria-label={`Favourite ${venue.name}`}
          onClick={() => toggleFavorite(venue.id)}
        >
          <Heart
            size={21}
            className={
              favorite ? 'text-primary fill-primary' : 'text-muted-foreground hover:text-primary'
            }
          />
        </button>
      </header>
      {group && (
        <p className="mt-2 flex flex-wrap items-baseline justify-between gap-x-2 text-sm tabular-nums">
          <span className="text-muted-foreground">{numPeople} guests · before drinks</span>
          <strong className="ml-auto text-right">
            {budget.fixed ? '' : '~'}NZ{budget.total}
          </strong>
        </p>
      )}
      {showContact && (
        <div className="mt-2 space-y-2 text-sm">
          <p>{advice || venue.group}</p>
          {contacts}
        </div>
      )}
      {!advice && (
        <>
          {walkIn && <p className="mt-2 text-sm font-medium">Walk in for dinner for {numPeople}.</p>}
          {hasTimes && result?.services ? (
            <Times
              key={date + numPeople + dinnerOnly}
              venue={venue}
              date={date}
              people={numPeople}
              services={result.services}
              summary={summary}
            />
          ) : (
            !(walkIn && dinnerOnly) && (
              <p className="mt-2.5 flex min-h-[42px] items-center text-sm text-muted-foreground">
                {result?.error
                  ? 'Couldn’t check times. Try the booking page.'
                  : isLoading
                    ? 'loading availability...'
                    : 'No online times for this search.'}
              </p>
            )
          )}
        </>
      )}
      <details className="group mt-2 text-sm">
        <summary className="inline-flex min-h-7 cursor-pointer items-center gap-1 font-medium text-muted-foreground hover:text-foreground">
          Groups &amp; BYO <ChevronDown size={15} className="group-open:rotate-180" />
        </summary>
        <div className="mt-1 space-y-2 rounded-xl bg-card p-3">
          {(!showContact || (advice && advice !== venue.group)) && <p>{venue.group}</p>}
          {venue.notes && <p>{venue.notes}</p>}
          <p>
            <strong>BYO</strong> · {venue.byo ?? 'Check with the restaurant'}
          </p>
          {!group && (
            <p>
              Estimated food cost for {numPeople} · NZ{budget.total} before drinks.
            </p>
          )}
          {!showContact && contacts}
          <div className="flex gap-4 underline underline-offset-4">
            <a href={venue.url} target="_blank" rel="noopener noreferrer">
              Booking page
            </a>
            {venue.source && (
              <a href={venue.source} target="_blank" rel="noopener noreferrer">
                Venue details
              </a>
            )}
          </div>
        </div>
      </details>
    </article>
  )
})
