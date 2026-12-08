'use client'

import ErrorPage from '@/components/ErrorPage'
import './globals.css'
import './ui-refresh.css'

// Replaces the root layout when that layout itself fails, so it brings its own html, body and styles.
export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="en" data-theme="light">
      <body className="antialiased">
        <title>Something went wrong | ScanMe</title>
        <ErrorPage error={error} retry={retry} />
      </body>
    </html>
  )
}
