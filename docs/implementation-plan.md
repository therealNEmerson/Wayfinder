# Wayfinder Implementation Plan

Build and validate one vertical slice at a time. Use clearly synthetic map data until the church provides and verifies real details.

## Settled MVP decisions

- Start with Milestones 0–3, then add destination discovery and routing.
- Use a clearly fictional synthetic campus with two buildings, varied floors, and
  explicit stairs, elevator, ramp, and outdoor cross-building test connections.
- Make destination search the primary visitor entry point, with event discovery
  as another way to choose a destination.
- Allow a visitor to select a manual start or scan a wall QR that identifies a
  canonical location. Unknown, expired, or inactive QR locations fall back to
  manual start selection. QR handling is ephemeral and does not collect identity
  or scan analytics.
- Offer the standard route as the default and an accessible route as an alternate
  when applicable. A standard route may include edges of unknown accessibility
  with disclosure; an accessible route requires every edge to be accessible.
- Use UUID/GUID values as stable location IDs. IDs are generated once and are
  never reused. Location names are display labels, not identifiers.
- Keep canonical location ownership with bundled map updates. Staff select from
  existing canonical locations and cannot publish events for missing or inactive
  locations. Historical event location references remain identifiable.
- Keep MVP events as one-time records associated with exactly one location.
  Recurrence is deferred. Event start/end values use UTC storage and local-time
  entry/display for the church.
- Use one staff role for event create, edit, publish, unpublish, and archive
  workflows. Deletion is an archive operation, not immediate permanent removal.
- Keep live events online-only in the MVP. The bundled map and routing remain
  available offline. Draft and unpublished events are never visitor-readable.

## Phase 1 — Foundation and map prototype

### Milestone 0: Create a runnable project baseline

**Status: Complete (2026-12-16).** Expo SDK 58 and TypeScript are set up in `apps/mobile`, with lint, type-check, and Jest smoke-test commands.

- Set up the Expo + TypeScript mobile app using an Expo-supported React Native version.
- Add the minimum scripts for running, type-checking, and testing.
- If shared packages are used, smoke-test that Expo resolves them correctly.

**Exit check:** The starter app runs on a phone simulator or device, and baseline checks pass.

### Milestone 1: Define the map domain model

**Status: Complete.** The contract is defined in `apps/mobile/src/domain/map.ts`
and documented in `docs/map-domain-model.md`.

- Define stable IDs and types for campus, building, floor, location, geometry, routing nodes, routing edges, and connectors.
- Specify the map schema version, coordinate units/origin, and how locations resolve to routing nodes.
- Keep the data model independent of the UI and future events backend.

**Exit check:** Types and documentation make the map structure unambiguous; runtime reference validation is implemented in Milestone 2.

### Milestone 2: Add synthetic map data and validation

- Create a small, clearly labeled sample map fixture—not a representation of the actual church.
- Use two synthetic buildings, two floors in the main building, and one floor in
  the secondary building.
- Include explicit test connectors for stairs, elevator, ramp, and outdoor
  cross-building travel.
- Validate unique IDs, floor/building references, geometry bounds, routing-edge references, and connector metadata.
- Add focused tests for valid and invalid fixtures.

**Exit check:** The sample passes validation; deliberately broken fixtures fail for the expected reasons.

### Milestone 3: Render and navigate the sample map

- Render one floor with SVG: room shapes, labels, and key map points.
- Add building/floor selection and a clear “schematic, unverified” indication.
- Check phone-sized layouts and accessible labels.

**Exit check:** A visitor can open the prototype and inspect the sample floors without relying on a live map service.

## Phase 2 — Finding and navigating to a destination

### Milestone 4: Add destination discovery and start selection

- Add destination search and map selection.
- Let visitors choose a known starting point manually.
- Support wall-QR starts for a canonical UUID location ID, with manual fallback
  for unknown or inactive locations.
- Highlight the selected destination.

**Exit check:** A destination can be found and selected without needing to understand the map schema.

### Milestone 5: Implement and test routing

- Add Dijkstra over explicit walkable connections.
- Include accessibility eligibility and explicit floor/building connectors.
- Present a standard route by default and an accessible alternate when available.
- Treat unknown accessibility as disclosed rather than accessible.
- Test same-floor routes, inaccessible edges, disconnected/no-route cases, floor changes, and cross-building routes.

**Exit check:** Routes follow graph edges only; impossible routes return a useful no-route result.

### Milestone 6: Present routes clearly

- Draw route segments on the relevant floor plans.
- Show floor/building transitions and concise directions.
- Avoid claiming precision beyond what the map data supports.

**Exit check:** A visitor can follow a route across the sample map, including a multi-floor or cross-building test route.

## Phase 3 — Live events and staff publishing

### Milestone 7: Define the location and event contract

- Decide how the backend’s event `location_id` stays aligned with canonical map location IDs.
- Use UUID/GUID location IDs generated once and never reused.
- Keep location catalog maintenance separate from staff event publishing.
- Add Supabase migrations, event constraints, and Row Level Security (RLS).
- Test published-only anonymous reads and staff-only mutations.

**Exit check:** Unknown/inactive locations and invalid time ranges are rejected; anonymous users cannot see drafts or change events.

### Milestone 8: Show live events in the visitor app

- Add published-event listing and event details with a directions action.
- Handle loading, empty, network-error, and offline states as appropriate.
- Keep event discovery online-only; do not cache stale events in the MVP.
- Verify publishing or editing an event changes visitor content without an app release.

**Exit check:** Events resolve to mapped locations by stable ID and can launch the route flow.

### Milestone 9: Build staff event management

- Add staff sign-in and create/edit/publish/unpublish/archive workflows.
- Use a location picker populated from the canonical catalog.
- Make validation errors and destructive actions clear.
- Use one staff role in the MVP.

**Exit check:** Authorized staff can manage events end-to-end, while database policies—not just hidden UI controls—enforce permissions.

## Phase 4 — Church validation and release readiness

### Milestone 10: Replace fixtures and prepare a pilot

- Populate the map only with church-supplied names, measurements, entrances, rooms, connections, and verified accessibility details.
- Walk routes on site with church reviewers; fix geometry and direction issues.
- Finalize setup, deployment, privacy, and map-update documentation.

**Exit check:** The church has reviewed the real map and routes; required security, accessibility, and build checks pass.

## Recommended first slice

Start with **Milestones 0–3**: a runnable Expo shell, validated map model, synthetic fixture, and visible floor-plan prototype. This delivers a small working result before introducing routing, Supabase, or the admin portal.

Before the events backend, decide how new or changed map locations will stay synchronized with event location IDs. With bundled local maps, map changes may initially require an app update.
