'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const tabs = [{ href: '/app/profile', label: 'Your details' }, { href: '/app/settings', label: 'Plan & account' }] as const

/** The switch between Profile and Settings. It sits on both pages, so it never disappears when you change side. */
export function ProfileTabs() {
  const pathname = usePathname()
  return (
    <nav aria-label="Profile and account" className="flex w-fit gap-1 rounded-[10px] border border-[var(--line)] bg-[var(--surface-strong)] p-1">
      {tabs.map((tab) => {
        const active = pathname === tab.href || pathname.startsWith(`${tab.href}/`)
        return <Link key={tab.href} href={tab.href} aria-current={active ? 'page' : undefined} className={`rounded-[7px] px-4 py-1.5 text-sm font-bold transition-colors ${active ? 'bg-[var(--lime)] text-[var(--on-lime)]' : 'text-[var(--muted)] hover:text-[var(--ink)]'}`}>{tab.label}</Link>
      })}
    </nav>
  )
}
