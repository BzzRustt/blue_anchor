import type { ReactNode } from 'react'

/**
 * Shaded notice for legal pages (privacy summary, right to object, billing summary, model cancellation form).
 * Uses the theme tokens only: ink on accent-soft is well above 4.5:1 in both the light and dark themes.
 */
export function Callout({ title, children, label }: { title: string; children: ReactNode; label?: string }) {
  return (
    <aside aria-label={label ?? title} className="rounded-xl border border-[var(--line)] border-l-4 border-l-[var(--accent)] bg-[var(--accent-soft)] p-4 text-[15px] leading-7 text-[var(--ink)] print:border print:bg-white">
      <p className="font-extrabold">{title}</p>
      <div className="mt-1 grid gap-2">{children}</div>
    </aside>
  )
}
