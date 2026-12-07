import Link from 'next/link'

/** Required before any payment. The server checks the box again (see `consentGiven`). Wording needs the owner's/solicitor's sign-off. */
export function CheckoutConsent({ what }: { what: string }) {
  return (
    <label className="flex items-start gap-3 text-xs leading-5 text-[var(--muted)] sm:col-span-3">
      <input type="checkbox" name="consent" required className="mt-0.5 h-4 w-4 shrink-0" />
      <span>
        I ask for {what} to start straight away. I understand that if I cancel within 14 days I must pay for what I have already used, as set out in the{' '}
        <Link href="/terms#refunds" className="font-bold underline">Terms</Link>. I have read the <Link href="/privacy" className="font-bold underline">Privacy Notice</Link>.
      </span>
    </label>
  )
}
