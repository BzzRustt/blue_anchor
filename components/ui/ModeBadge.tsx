import { Ghost, Handshake, IdentificationCard, Sparkle, Briefcase } from '@phosphor-icons/react/dist/ssr'

const modes = {
  basic: { name: 'Basic', icon: IdentificationCard },
  networking: { name: 'Networking', icon: Handshake },
  incognito: { name: 'Incognito', icon: Ghost },
  creator: { name: 'Creator', icon: Sparkle },
  portfolio: { name: 'Portfolio', icon: Briefcase },
}

export function ModeBadge({ mode, label }: { mode: string | null; label?: string }) {
  const key = mode && mode in modes ? mode as keyof typeof modes : null
  const info = key ? modes[key] : null
  const Icon = info?.icon ?? IdentificationCard
  return <span className="mode-badge" data-mode={key ?? 'unknown'}><Icon size={14} aria-hidden="true" />{label ?? info?.name ?? 'Mode'}</span>
}

export function PersonAvatar({ name, anonymous = false, className = '' }: { name: string; anonymous?: boolean; className?: string }) {
  const initials = name.trim().split(/\s+/).map(part => part[0]).join('').slice(0, 2).toUpperCase()
  const tone = [...name].reduce((sum, char) => sum + char.charCodeAt(0), 0) % 4
  return <span aria-hidden="true" className={`person-avatar ${className}`} data-tone={anonymous ? 'neutral' : tone}>{anonymous ? <Ghost size={21} /> : initials || '?'}</span>
}
