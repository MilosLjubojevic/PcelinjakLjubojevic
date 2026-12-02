"use client"

import Link from "next/link"
import type { ComponentProps } from "react"
import { trackEvent } from "@/lib/analytics"

type Props = ComponentProps<typeof Link> & {
  event: string
  params?: Record<string, unknown>
}

/** next/link that also sends a GA4 event — lets server components keep analytics. */
export function TrackedLink({ event, params, onClick, ...props }: Props) {
  return (
    <Link
      {...props}
      onClick={(e) => {
        trackEvent(event, params)
        onClick?.(e)
      }}
    />
  )
}
