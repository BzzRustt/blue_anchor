import type { MetadataRoute } from 'next'

// Keep account pages, QR response pages and event attendee pages (which hold personal data) out of search results.
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: '*', allow: '/', disallow: ['/app', '/api', '/t/', '/e/', '/u/', '/prototype'] } }
}
