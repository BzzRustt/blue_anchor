'use client'

import { useEffect } from 'react'
import Link from 'next/link'

/** Shared body of app/error.tsx and app/global-error.tsx. Never shows error.message: it can leak internals. */
export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error)
  }, [error])

  const digest = error instanceof Error && 'digest' in error && typeof error.digest === 'string' ? error.digest : null

  return (
    <main className="grid min-h-screen place-items-center bg-[var(--background)] px-5 text-[var(--foreground)]">
      <div className="soft-card max-w-md p-8 text-center sm:p-12">
        <p className="eyebrow">Something went wrong</p>
        <h1 className="mt-4 text-3xl font-black tracking-[-0.04em]">Sorry, that did not work</h1>
        <p className="mt-4 text-[var(--muted)]">Please try again. If it keeps happening, wait a minute and reload the page.</p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={() => retry()} className="action-primary inline-flex">
            Try again
          </button>
          <Link href="/" className="action-secondary inline-flex">
            Back home
          </Link>
        </div>
        {digest && <p className="mt-6 text-xs text-[var(--muted)]">Reference: {digest}</p>}
      </div>
    </main>
  )
}
