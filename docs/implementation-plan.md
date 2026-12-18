# Wayfinder Implementation Plan

Build and validate one vertical slice at a time. Use clearly synthetic map data until the church provides and verifies real details.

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
- Highlight the selected destination.

**Exit check:** A destination can be found and selected without needing to understand the map schema.

### Milestone 5: Implement and test routing

- Add Dijkstra over explicit walkable connections.
- Include accessibility eligibility and explicit floor/building connectors.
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
- Add Supabase migrations, event constraints, and Row Level Security (RLS).
- Test published-only anonymous reads and staff-only mutations.

**Exit check:** Unknown/inactive locations and invalid time ranges are rejected; anonymous users cannot see drafts or change events.

### Milestone 8: Show live events in the visitor app

- Add published-event listing and event details with a directions action.
- Handle loading, empty, network-error, and offline/stale-data states as appropriate.
- Verify publishing or editing an event changes visitor content without an app release.

**Exit check:** Events resolve to mapped locations by stable ID and can launch the route flow.

### Milestone 9: Build staff event management

- Add staff sign-in and create/edit/publish/unpublish/delete workflows.
- Use a location picker populated from the canonical catalog.
- Make validation errors and destructive actions clear.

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
