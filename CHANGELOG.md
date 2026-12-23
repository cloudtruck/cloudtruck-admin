# Changelog

### 2026-12-23 — Customer detail: PAN autofill moved under the PAN field

#### Changed
- `src/app/(dashboard)/customers/[id]/page.tsx`: `PanAutofill` now sits directly under the PAN input, inside the same grid cell, instead of in its own row above the info grid. Layout only; the component's behavior and its warning before replacing a PAN are unchanged.

#### Added
- `src/components/common/PanAutofill.test.tsx`: covers `panFromGstin`, hidden states, autofill click, and the replace-PAN warning.

### 2026-12-23 — Autofill PAN from GSTIN

#### Added
- `src/components/common/PanAutofill.tsx` (+ test): button that fills the PAN from the GSTIN, warning first if a different PAN is there. Used on customer detail and create, supplier add and edit, organization address add and edit, and organization settings.
- Organization settings: PAN Number field.

### 2026-12-19 — Customer quote acceptance in the CRM

#### Added
- `src/components/bookings/PricingDetails.tsx`: "Customer response" row (`Accepted on <date>` or `Awaiting customer`) next to "Quote sent".
- `src/components/bookings/BookingFilters.tsx`, `src/types/booking.types.ts`: "Customer accepted" list filter (`quoteAccepted=true`); `quote.acceptedAt` and `quoteStatus` types.
- `src/components/bookings/BookingCard.tsx`, `src/components/common/StatusBadge.tsx`: QUOTE ACCEPTED badge on the list card when `quoteStatus === 'accepted'`.
- Tests in `AwaitingQuote.test.tsx`. Needs backend PR cloudtruck-backend#34.

### 2026-12-17 — Booking detail: "Awaiting quote" in Payment Information, testable quote button

#### Changed
- `src/components/bookings/PaymentInfo.tsx`: customer price shows "Awaiting quote" instead of ₹0 for an unpriced booking.
- `src/components/bookings/QuoteButton.tsx` (new), `src/app/(dashboard)/bookings/[id]/page.tsx`: the Send/Revise quote button and its visibility rules (unpriced or quoted, created/under-review, `booking.update` or super-admin) moved out of the page into a component. `PermissionGuard` is a route-level guard, so inline `hasPermission` stays.
- `src/components/bookings/AwaitingQuote.test.tsx`: covers PaymentInfo and QuoteButton visibility.

### 2026-12-17 — CRM quote sending and queue

#### Added
- `src/components/bookings/SendQuoteModal.tsx`, `src/app/(dashboard)/bookings/[id]/page.tsx`, `src/components/bookings/PricingDetails.tsx`: send or revise a quote from booking details, show quote author/time, and refresh booking details on success. The action is permission-gated.
- `src/lib/api.ts`, `src/types/booking.types.ts`, `src/components/bookings/BookingFilters.tsx`: expose the quote request and awaiting-quote list filter (the existing bookings hook already forwards filter values).
- `src/components/bookings/AwaitingQuote.test.tsx`: modal validation/submission, quote metadata, and filter toggle coverage.

### 2026-12-16 — "Awaiting quote" shown for bookings with no customer price

#### Added
- `src/components/common/StatusBadge.tsx`: `awaiting-quote` badge (amber).
- `src/components/bookings/BookingCard.tsx` and `src/app/(dashboard)/bookings/[id]/page.tsx`: an AWAITING QUOTE badge under the status badge when `customerPrice` is 0/missing (no-fare "Get quote" bookings).
- `src/components/bookings/AwaitingQuote.test.tsx`: tests for the badge and pricing row.

#### Changed
- `src/components/bookings/PricingDetails.tsx`: Customer Price shows "Awaiting quote" instead of "₹0" when no price is set. Staff set the price via Edit Booking (existing Customer Price field, `PATCH /bookings/:id`); no backend change needed.

### 2026-12-16 — Unloading status shown across admin views

#### Fixed
- The driver app now sends the `unloading` status, which several admin views did not handle:
  - `src/components/dashboard/StatusDistributionChart.tsx`: `unloading` has its own colour (amber) instead of none.
  - `src/lib/maps.ts`: unloading trucks use the amber "at location" marker, like reached-pickup and reached-destination.
  - `src/components/tracking/LiveTripFilters.tsx`: an "Unloading" option in the live-trip status filter (live trips now include unloading).
  - `src/components/bookings/DocumentsSection.tsx`: an unloading trip with no loading images shows "No loading images uploaded" instead of "available after loading".
