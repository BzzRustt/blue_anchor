/**
 * Facts shown on the legal pages. One place to edit, one place to review.
 * Anything not yet approved by the owner is left EMPTY: the pages then leave it out instead of showing a placeholder,
 * and `legalGaps()` lists what is still missing so the launch gate stays closed. Never fill a value here that the owner has not confirmed.
 */
export const LEGAL = {
  product: 'ScanMe',
  /** Legal name, form and postal address of whoever runs ScanMe. */
  operator: 'BzzR Options (sole trader), London, United Kingdom' as string,
  /** Company number and place of registration, if a company. */
  registration: '' as string,
  /** ICO data protection registration number (fee), or the reason none is needed. */
  icoNumber: 'registration in progress' as string,
  contactEmail: 'bzzroptions@gmail.com',
  /** Monitored inbox for privacy requests and complaints. */
  privacyEmail: 'bzzroptions@gmail.com' as string,
  /** Monitored inbox for safety reports and appeals. */
  safetyEmail: 'bzzroptions@gmail.com' as string,
  /** Where cancellation notices go (also shown with the model cancellation form). */
  cancellationEmail: 'bzzroptions@gmail.com' as string,
  lastUpdated: '7 December 2026',
  /** Date the terms version below takes effect. Empty until approved. */
  effectiveDate: '7 December 2026' as string,
  /** Version recorded against purchases and on confirmation emails. */
  termsVersion: '1.0' as string,
  minimumAge: 16,
}

/** Required facts that are still empty. Launch gate: this must be empty before paid sales or public sign-up. */
export function legalGaps(facts: Record<string, string | number> = LEGAL): string[] {
  const required = ['operator', 'icoNumber', 'privacyEmail', 'safetyEmail', 'cancellationEmail', 'effectiveDate', 'termsVersion']
  return required.filter((k) => !String(facts[k] ?? '').trim())
}
