# UK launch: internal review notes (not public copy)

Date: 30 Nov 2026. Proposed text: `outputs/uk-launch-2026-11-30/ScanMe-UK-legal-draft.html`. Facts live in `lib/legal.ts`; `legalGaps()` lists what is still empty. Public pages omit anything not approved.

## Pending owner / legal decisions (each keeps its gate closed)
| Decision | Gate |
|---|---|
| Legal operator name, form, address, company no., ICO fee registration, effective date, terms version (`lib/legal.ts`) | Free public sign-up, all paid |
| Monitored privacy, safety and cancellation inboxes | Free public sign-up, all paid |
| `scanme_guest` (30-day cookie across scans, responses, clicks): exempt (strictly necessary) or consent? Split abuse-prevention from analytics. Not yet changed in code | Free QR launch |
| Retention periods: responses, scans, device ids, event and conversation history, support/safety records, backups; real deletion for the Free 30-day view (today it is display only, nothing deletes) | Free public sign-up |
| Accounting records kept after account/event deletion (today `event_purchases` cascades away on deletion): needs a retained-record table | Paid events |
| Supplier locations, transfer safeguards, DPA security schedule and sub-processor notice period | Paid events (organiser DPA) |
| VAT: is the business registered, are prices final consumer prices; `automatic_tax` stays off | Pro, paid events |
| Cooling-off: early-start waiver wording and decline path; intro-price renewal notices; online cancellation under the final UK subscription rules (check commencement) | Pro |
| Event upgrade policy: today the full higher tier is charged. Preferred: charge the difference after confirmed payments (credit, tax, refund rules). Keep upgrades off or disclose the full charge | Paid events |
| Account closure with an active subscription: code now cancels immediately, no automatic refund; confirm paid-access, open-invoice and refund treatment | Pro |
| Online Safety Act scope, risk assessment, report and appeal owner before event messaging opens to customers | Event messaging |
| Minimum age (16 in code) | Free public sign-up |

## Corrections made to public copy to match the code
- Visitors' raw IP is not stored, but signed-in session records do hold IP and browser details: privacy notice now says so.
- Privacy notice previously said "no cookie banner" and omitted `scanme_guest` and QR Studio storage: removed, and a Cookie and storage notice now lists them.
- Privacy notice claimed 6-year payment retention while event deletion cascades payment rows: wording now says accounting records are kept, period to be confirmed, until the retained-record table exists.

## Sources to confirm (record the date read before finalising)
ICO privacy information, ICO PECR storage and access, ICO controller-processor contracts, ICO complaints guidance, GOV.UK online selling, Consumer Contracts Regulations, government subscription guidance, CMA price transparency, Ofcom online safety guide, ASA introductory pricing. Not yet fetched in this pass.
