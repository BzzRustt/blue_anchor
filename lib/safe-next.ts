/**
 * Where to send someone after sign-in. Only in-app paths under /app or /e/<slug> are honoured,
 * optionally followed by more path, a ?query or a #fragment (e.g. /e/summit#keep). The tail may
 * hold only printable ASCII other than a backslash, so no //host, /\host, whitespace or control
 * characters can turn it into another site. Anything else falls back to /app.
 */
export function safeNext(next: string | undefined | null): string {
  return next && /^\/(app|e\/[a-z0-9-]{1,80})([/?#][\x21-\x5b\x5d-\x7e]*)?$/.test(next) ? next : '/app'
}
