'use client'

import { usePathname } from 'next/navigation'
import type { ReactNode } from 'react'

/** Only route changes replay the entrance; typing and server refreshes keep their state. */
export function RouteMotion({ children, className = '', motionKey = '' }: { children: ReactNode; className?: string; motionKey?: string }) {
  const pathname = usePathname()
  return <div key={`${pathname}:${motionKey}`} className={`route-motion ${className}`}>{children}</div>
}
