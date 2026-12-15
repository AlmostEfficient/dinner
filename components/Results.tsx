'use client'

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
import { format, parseISO } from 'date-fns'

function Contacts({ venue, date, people }: { venue: Restaurant; date: string; people: number }) {
  const subject = encodeURIComponent(`Table for ${people} on ${format(parseISO(date), 'd MMMM yyyy')}`)
  const sms = venue.id === '2091'
  const Icon = sms ? MessageSquare : Phone
  return (
    <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm font-medium">
      {venue.email && (
        <a
          className="inline-flex items-center gap-1.5 underline underline-offset-4"
          href={`mailto:${venue.email}?subject=${subject}`}
        >
          <Mail size={15} />
          Email
        </a>
      )}
      {venue.phone && (
        <a
          className="inline-flex items-center gap-1.5 underline underline-offset-4"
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
    searchTerm,
    favorites,
    toggleFavorite,
  } = useAvailability()
  const filtered = useAvailabilityFilter(results, searchTerm, dinnerOnly)
  const byId = new Map(filtered.map((r) => [r.restaurantId, r]))
  const matches = RESTAURANTS.filter((r) =>
    r.name.toLowerCase().includes(searchTerm.trim().toLowerCase()),
  )
  const rank = (venue: Restaurant) => {
    if (favorites.includes(venue.id)) return 0
    if (byId.get(venue.id)?.services?.length) return 1
    if (bookingAdvice(venue, date, numPeople) || dinnerWalkIn(venue, date, numPeople)) return 2
    return 3
  }
  if (error) return <p role="alert">{error}</p>
  if (!matches.length) return <p>No matching restaurants.</p>

  return (
    <section className="w-full space-y-4" aria-busy={isLoading}>
      <h2 className="text-center text-lg font-semibold">
        {dinnerOnly ? 'dinner' : 'food'} for {numPeople},{' '}
        {format(parseISO(date), 'EEEE, MMMM d').toLowerCase()}
      </h2>
      {matches
        .sort((a, b) => rank(a) - rank(b))
        .map((venue) => {
          const budget = foodBudget(venue, numPeople)
          const result = byId.get(venue.id)
          const favorite = favorites.includes(venue.id)
          const advice = bookingAdvice(venue, date, numPeople)
          const showContact = advice || (venue.contactFrom && numPeople >= venue.contactFrom)
          const walkIn = dinnerWalkIn(venue, date, numPeople)
          const services = result?.services ?? []
          const contacts = <Contacts venue={venue} date={date} people={numPeople} />
          return (
            <article
              key={venue.id}
              className="p-4 rounded-lg bg-card shadow-md space-y-3 border border-border/50"
            >
              <header className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-xl font-semibold">
                    <a
                      href={venue.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:underline"
                    >
                      {venue.name} <ArrowUpRight className="inline align-baseline" size={16} />
                    </a>
                  </h3>
                  <div className="mt-1 flex flex-wrap gap-x-2 text-sm text-muted-foreground">
                    <span>{venue.area}</span>
                    <span aria-hidden>·</span>
                    <span className="font-semibold text-foreground">{priceTier(budget)}</span>
                    <span>
                      {budget.fixed ? 'Set menu ' : '~'}
                      {budget.perHead} pp
                    </span>
                  </div>
                </div>
                <button
                  className="p-2 -mr-2 -mt-1 cursor-pointer"
                  aria-pressed={favorite}
                  aria-label={`Favourite ${venue.name}`}
                  onClick={() => toggleFavorite(venue.id)}
                >
                  <Heart
                    size={21}
                    className={favorite ? 'text-red-500 fill-red-500' : 'text-muted-foreground'}
                  />
                </button>
              </header>
              {showContact && (
                <div className="space-y-2 rounded-md bg-muted p-3 text-sm">
                  <p>{advice || venue.group}</p>
                  {contacts}
                </div>
              )}
              {!advice && (
                <>
                  {walkIn && <p className="text-sm font-medium">Walk in for dinner for {numPeople}.</p>}
                  {services.length ? (
                    <a
                      className="block space-y-3"
                      target="_blank"
                      rel="noopener noreferrer"
                      href={venue.url}
                    >
                      {services.map((service) => (
                        <div key={service.name}>
                          <h4 className="text-sm font-medium mb-1.5">{service.name}</h4>
                          <ul className="grid grid-cols-3 gap-2">
                            {service.times.map((slot) => (
                              <li
                                key={slot.time}
                                className={`rounded-md py-1.5 text-center font-medium text-sm ${slot.onlySharedTablesRemain ? 'bg-accent/20' : 'bg-secondary/20'} hover:bg-secondary/35`}
                              >
                                {slot.name}
                                {slot.onlySharedTablesRemain && '*'}
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                      {services.some((s) => s.times.some((t) => t.onlySharedTablesRemain)) && (
                        <p className="text-xs">* Shared tables only</p>
                      )}
                    </a>
                  ) : (
                    !(walkIn && dinnerOnly) && (
                      <p className="text-sm text-muted-foreground">
                        {result?.error
                          ? 'Couldn’t check times. Try the booking page.'
                          : !result && isLoading
                            ? 'Checking times…'
                            : 'No online times for this search.'}
                      </p>
                    )
                  )}
                </>
              )}
              <details className="group border-t pt-2 text-sm">
                <summary className="flex cursor-pointer items-center justify-between font-medium">
                  <span>
                    Groups &amp; BYO
                    {venue.contactFrom && !showContact && ` · Contact for ${venue.contactFrom}+`}
                  </span>
                  <ChevronDown size={16} className="group-open:rotate-180" />
                </summary>
                <div className="space-y-2 pt-3">
                  {(!showContact || (advice && advice !== venue.group)) && <p>{venue.group}</p>}
                  {venue.notes && <p>{venue.notes}</p>}
                  <p>
                    <strong>BYO</strong> · {venue.byo ?? 'Check with the restaurant'}
                  </p>
                  <p className="text-muted-foreground">
                    {budget.fixed ? 'Set menu' : 'Estimated food cost'} for {numPeople} · NZ
                    {budget.total} before drinks.
                  </p>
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
        })}
    </section>
  )
}
