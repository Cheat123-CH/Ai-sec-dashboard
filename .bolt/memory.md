# Project memory

## Product intent & audience

- AI-SEC Endpoint Protection quarantine workflow for security/admin users reviewing quarantined files and taking restore or reject actions.
- Existing quarantine dashboard should remain production-oriented and familiar while supporting deeper file investigation without leaving the page.

## Brand personality & voice

- Trustworthy, calm, security-focused, and operational.
- Use concise labels and reassuring status language; distinguish threat severity from handling state.
- Existing product language includes “Threat Contained,” “Quarantined,” “Agent Online,” and “Security Status.”

## Visual design & UX direction

- Preserve the existing dashboard aesthetic: white cards, soft blue accents, rounded corners, and Inter-style typography.
- Do not redesign the existing stat cards or overall table styling.
- Quarantine table now omits Detected Threat and Status columns; current visible columns are File/Activity, Endpoint, Request Time, and Action.
- Quarantine and Request Restore action buttons must have matching dimensions and remain fully readable.
- Clicking a row or its detail/review control opens a responsive file detail panel and highlights the selected row.
- Detail panel uses a fixed right-side layout on wide screens and a drawer/overlay treatment on smaller screens; header and tabs remain fixed while the panel body scrolls.
- Detail content is organized into Details, Timeline, and Endpoint tabs, with the active tab clearly indicated in blue.
- Detail header should surface file identity, path, threat/handling pills, and a close control. Long paths, hashes, and IDs must wrap or truncate safely.
- Response actions should be prominent, equal-sized, and stack when needed on narrow screens.
- Preserve keyboard/focus behavior and accessible tab semantics; Escape and overlay clicks close the panel where applicable.
- Use toast/confirmation feedback for destructive or state-changing actions, and provide copy feedback for hashes.

## Decisions, constraints & rationale

- Continue the existing Vite/React implementation rather than converting the page to a separate plain-HTML project; the delivered page compiles successfully.
- Keep changes scoped to the quarantine experience: table column cleanup, equal action sizing, responsive detail drawer, tabs, confirmations, status updates, copy interaction, toast feedback, and focus handling.
- File details are rendered from item data so opening different rows presents row-specific information.
- Action confirmation updates the relevant status in both the table and detail panel.
- Responsive behavior was implemented with desktop, tablet, and mobile layouts, including protection against horizontal page overflow.
- Existing sidebar wording, including Audit Log, remains unchanged.
- Build/type checks and browser error checks were reported clean after implementation.

## Open questions & assumptions

- The exact persistence mechanism for status changes is not established; current updates appear to be client-side UI state.
- The final source organization and whether all requested comments/data details are present should be verified if further maintenance is needed.
- No backend/API contract or authentication/authorization behavior is documented for restore and reject actions.