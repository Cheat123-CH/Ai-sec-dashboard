# Project memory

## Product intent & audience

- AI-SEC Endpoint Protection supports security and admin users managing endpoint inventory, quarantined files, restore requests, and protection activity.
- The product includes an Overview dashboard for monitoring endpoint protection and restore activity.
- The product includes a cybersecurity SaaS login experience intended to establish trust and protection immediately through polished security-focused visuals.

## Brand personality & voice

- Trustworthy, calm, security-focused, and operational.
- Use concise labels and reassuring status language; distinguish threat severity from handling state.
- Existing product language includes “Threat Contained,” “Quarantined,” “Agent Online,” “Security Status,” “Total Quarantine,” and “Restore Requests.”
- Login visuals should communicate modern, dependable protection without relying on text inside the artwork.

## Visual design & UX direction

- Preserve the existing dashboard aesthetic: white cards, soft blue accents, rounded corners, and Inter-style typography.
- Overview KPI cards retain their existing values, styling, colors, and icons when labels are updated.
- Overview KPI labels include “Total Quarantine” and “Restore Requests,” replacing “Offline Endpoints” and “Open Alerts.”
- The Endpoints page table omits the selection checkbox, Operating System, Status, Open Alerts, and Actions columns; remaining endpoint information and interactions are preserved.
- The Endpoints page no longer includes the “All operating systems” filter. Remaining filters are unchanged.
- Agent Health status badges use a consistent width and height while preserving their existing labels, colors, and status dots.
- Quarantine table currently shows File/Activity, Endpoint, Request Time, and Action; Detected Threat and Status columns remain omitted.
- Quarantine and Request Restore action buttons use matching dimensions and remain readable.
- Selecting a row or review control opens a responsive file detail panel and highlights the selected row.
- Detail panel is fixed on the right on wide screens and uses a drawer/overlay on smaller screens. Header and tabs remain fixed while the body scrolls.
- Detail content is organized into Details, Timeline, and Endpoint tabs with a clearly indicated blue active state.
- Detail headers surface file identity, path, threat/handling pills, and close control. Long paths, hashes, and IDs wrap or truncate safely.
- Response actions are prominent, equal-sized, and stack on narrow screens.
- Preserve keyboard/focus behavior and accessible tab semantics; Escape and overlay clicks close the panel where applicable.
- Use toast/confirmation feedback for state-changing or destructive actions, and copy feedback for hashes.
- Login illustration uses a lightweight embedded SVG: silver isometric laptop, luminous blue display with white shield/checkmark, orbit ring, and floating frosted-glass security tiles.
- Use a soft blue/white palette, subtle glow and shadows, and a clean light-blue or transparent surrounding background. Keep artwork free of embedded text and responsive across the login layout.

## Decisions, constraints & rationale

- Continue the existing Vite/React implementation rather than converting the page to a separate plain-HTML project.
- Overview KPI label changes are scoped to terminology only; existing KPI values, styling, colors, and icons remain unchanged.
- Endpoint cleanup is scoped to removing the selection checkbox, four specified data/action columns, and the operating-system filter; remaining endpoint details, filters, and interactions stay intact.
- Agent Health badge sizing is standardized without changing health semantics or visual status coding.
- Quarantine changes are scoped to table cleanup, equal action sizing, responsive detail drawer, tabs, confirmations, status updates, copy interaction, toast feedback, and focus handling.
- File details are rendered from item data so each selected row presents row-specific information.
- Action confirmation updates the relevant status in both the table and detail panel.
- Responsive behavior includes desktop, tablet, and mobile layouts with protection against horizontal page overflow.
- Existing sidebar wording, including Audit Log, remains unchanged.
- Login artwork is embedded directly in the page as SVG to avoid external asset loading while retaining scalable quality.
- Endpoint updates, including checkbox removal and Agent Health sizing, passed type checking, build verification, and browser diagnostics.
- The Overview label update was reported to compile successfully.

## Open questions & assumptions

- The exact persistence mechanism for status changes is not established; current updates appear to be client-side UI state.
- No backend/API contract or authentication/authorization behavior is documented for restore, reject, or endpoint-management actions.
- No separate definition is documented for how “Total Quarantine” and “Restore Requests” values are calculated.
- The remaining Endpoints filters and their exact semantics are not documented beyond the removed operating-system filter.
- The final source organization and whether all requested comments/data details are present should be verified if further maintenance is needed.
- The login illustration’s precise placement, dimensions, and behavior within the surrounding login layout may need validation at additional viewport sizes.