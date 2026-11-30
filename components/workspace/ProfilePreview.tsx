'use client'

import { useEffect, useState } from 'react'
import { VisitorPage, type VisitorPageProps } from '@/components/VisitorPage'
import type { OwnerProfile } from '@/lib/modes'

const fields = new Set(['name', 'bio', 'role', 'company', 'lookingFor', 'canOffer', 'interests', 'instagram', 'tiktok', 'linkedin', 'youtube', 'spotify', 'website', 'portfolioUrl'])

/** Drafts are only for this owner's preview. VisitorPage still enforces the selected Mode's visibility. */
export function ProfilePreview(props: Omit<VisitorPageProps, 'preview'>) {
  const [draft, setDraft] = useState<Partial<OwnerProfile>>({})
  useEffect(() => {
    const update = (event: Event) => {
      const field = event.target
      if (!(field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement) || !field.closest('.profile-details-form') || !fields.has(field.name)) return
      const name = field.name, value = field.value
      setDraft(current => ({ ...current, [name]: value }))
    }
    document.addEventListener('input', update)
    return () => document.removeEventListener('input', update)
  }, [])
  return <><p className="text-xs text-[var(--muted)]">{Object.keys(draft).length ? 'Unsaved preview. Save your profile to share these changes.' : 'Updates as you type. Your Mode controls what is shown.'}</p><VisitorPage {...props} owner={{ ...props.owner, ...draft }} preview /></>
}
