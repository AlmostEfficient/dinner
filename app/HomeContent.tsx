'use client'

import { AvailabilitySearchForm } from '@/components/Form'
import { AvailabilityResults } from '@/components/Results'

export default function HomeContent() {
  return (
    <main className="mx-auto min-h-screen max-w-[960px] px-4 pb-14 sm:px-7">
      <h1 className="pt-5 pb-1 text-center text-[29px] font-extrabold tracking-tight sm:pt-8 sm:text-4xl">
        dinner time <span aria-hidden="true">😋</span>
      </h1>
      <AvailabilitySearchForm />
      <AvailabilityResults />
    </main>
  )
}
