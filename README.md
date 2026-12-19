# ObligationDesk

Control desk prototype for a compliance agent: synthetic filing obligations routed to auto-draft / human approval / expert escalation by confidence and risk, with a visible evaluation set.

**Honesty:** prototype, synthetic fictional clients only. No real filings, users, or legal/tax advice. Confidence scores are illustrative assumptions, not measurements.

## Why
Built for the Commenda Product Manager role (Dec 2026). In legal/tax work the product question is where agent autonomy must stop: evidence per obligation, a movable autonomy bar, and eval failures kept visible instead of averaged away.

## Run
Open `index.html` — prefilled queue, KPIs, eval table render on load, no setup/upload/API key. Move the autonomy bar or approve/escalate a row; counts and takeaway update. Tests: `node test/logic.test.js`.

## Design token plan
1. Domain metaphor: filing-room ledger with routing stamps.
2. Palette: sage paper #dfe5dc, filing green #17352b, stamp amber #d99a26, escalation red #a12c1f.
3. Type: Space Grotesk (headings) + IBM Plex Sans/Mono (ledger numerals).
4. Layout: dark ledger header, KPI strip, dense queue table, eval table.
5. Signature: rotated routing stamps (auto-draft / approve / escalate).
6. Voice: precise, accountable. Buttons: "Open the approval queue", "Approve", "Escalate".
