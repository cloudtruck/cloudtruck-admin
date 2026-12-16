# Changelog

### 2026-12-16 — Unloading status shown across admin views

#### Fixed
- The driver app now sends the `unloading` status, which several admin views did not handle:
  - `src/components/dashboard/StatusDistributionChart.tsx`: `unloading` has its own colour (amber) instead of none.
  - `src/lib/maps.ts`: unloading trucks use the amber "at location" marker, like reached-pickup and reached-destination.
  - `src/components/tracking/LiveTripFilters.tsx`: an "Unloading" option in the live-trip status filter (live trips now include unloading).
  - `src/components/bookings/DocumentsSection.tsx`: an unloading trip with no loading images shows "No loading images uploaded" instead of "available after loading".
