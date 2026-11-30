import type { InboxItem } from './inbox'

export function responsePresentation(item: InboxItem) {
  const named = item.mode === 'networking' && item.answers.length > 1 && !!item.answers[0][1].trim()
  const anonymous = item.mode === 'incognito'
  const sender = anonymous ? 'Anonymous visitor' : named ? item.answers[0][1].trim() : `Visitor ${item.visitor}`
  const excerpt = (named ? item.answers.slice(1) : item.answers).map(([, answer]) => answer.trim()).find(Boolean) || 'No written answer'
  return { sender, excerpt, anonymous }
}
