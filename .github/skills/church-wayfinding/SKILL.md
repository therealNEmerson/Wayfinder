---
name: church-wayfinding
description: Project-specific guidance for designing, implementing, testing, and extending a low-cost church campus indoor wayfinding app with live events and staff-managed event publishing.
---

# Church Wayfinding Project Skill

Use this skill whenever working on the church wayfinding product, its map data, routing, events, Supabase backend, or staff admin.

## 1. Product goal

The customer is a church with two campus buildings. New visitors are often told that the campus is difficult to navigate. The product should reduce that friction by helping people answer:
- What is happening?
- Where is it happening?
- How do I get there from where I am?

The app is not intended to be a general-purpose GIS product.

## 2. MVP scope

### Visitor mobile app
- Browse today's and upcoming published events.
- Search and browse destinations/locations.
- Open an event and see its location.
- Choose a starting point manually (known entrance/landmark) or select one on the map.
- View a floor plan, destination marker, route overlay, and concise written directions.
- Switch buildings/floors as required by the route.
- Work with the local map/routing data without a live mapping service.

### Staff web admin
- Staff sign-in.
- List events.
- Create, edit, publish, unpublish, and delete events.
- Choose an existing mapped location from a picker.
- Changes to published events appear in the visitor app after refresh/sync, with no developer or app-store release.

### Explicitly out of scope initially
- Indoor GPS or automatic positioning.
- BLE beacon or Wi-Fi positioning.
- AR, 3D maps, voice navigation, or turn-by-turn live tracking.
- Push notifications.
- Visitor accounts or tracking.
- Full visual map editor.
- Staff editing of floor-plan geometry (unless separately approved).
- Complex recurring-event rules unless specifically requested.
- Third-party paid indoor-mapping platforms.

## 3. Recommended technical design

### Mobile
- React Native + TypeScript.
- Expo is a reasonable initial toolchain; verify package compatibility before adding native modules.
- Use a vector renderer such as `react-native-svg` for floor plans. The map is a local 2D drawing, not a geographic basemap.
- Keep map rendering, map data access, pathfinding, and event API access in separate modules.

### Admin
- React + TypeScript responsive web app.
- Reuse shared types, schemas, and location catalog where possible.
- Design for nontechnical staff and phone/tablet/desktop browser use.

### Backend
- Supabase Postgres + Auth + Row Level Security.
- Use database migrations checked into source control.
- Public/anonymous access: read published events and the minimum public location data needed to display them.
- Staff access: manage events according to authenticated role.
- Do not ship service-role credentials to clients.
- Use Supabase-generated APIs/client libraries rather than inventing an unnecessary custom API server.

### Map data
- Keep map geometry and routing data in versioned JSON for the first release.
- Use stable IDs across app releases and backend records.
- Store simple local coordinates (e.g. feet or normalized units) per floor; do not use latitude/longitude for indoor geometry.
- Each floor has its own coordinate space and dimensions.
- Keep geometry (what is drawn) separate from routing graph (where people can walk).
- Include a schema version and validation.

### Routing
- Represent walkable paths as nodes and edges.
- Edges represent traversable connections, not merely visual adjacency.
- Doors/openings connect corridors to rooms; walls are not traversable.
- Use Dijkstra or A*. For a small map, Dijkstra is acceptable and easier to validate; use A* only with a correct admissible heuristic.
- Edge metadata should include distance/cost and accessibility eligibility.
- Model stairs/elevators and outdoor connectors explicitly.
- A cross-floor route must include a valid vertical connector; a cross-building route must include an outdoor path and building entrances.
- Route results should include ordered nodes/edges and floor segments for rendering and instructions.
- If a route is impossible, show a useful no-route message rather than drawing a line through walls.

## 4. Domain model and relationships

Use stable IDs and normalized relationships.

Suggested entities:
- `campuses`
- `buildings`
- `floors`
- `locations`
- `events`
- `staff_profiles` or equivalent role mapping

Map-specific data may be stored as JSON files initially:
- `geometry`: polygons/lines/points for rooms, corridors, doors, entrances, stairs, elevators, landmarks.
- `routing_nodes`: walkable graph nodes with floor/building references and local x/y coordinates.
- `routing_edges`: graph connections, distance, accessibility and connector metadata.

A location should have at least:
- stable `id`
- `name`
- `type`
- `building_id`
- `floor_id` (nullable for outdoor locations)
- geometry or map anchor
- destination routing node ID (or a documented way to resolve to one)
- `is_active`

An event should have at least:
- stable `id`
- `title`
- optional `description`
- `starts_at`
- `ends_at`
- `location_id`
- `status` (draft/published/cancelled or an equally clear documented model)
- created/updated timestamps

**Important:** `events.location_id` references a location ID. Never store only `"Room 204"` as free text. The location object is the source of truth for its display name and route destination.

If the map remains bundled locally, make sure the backend event's `location_id` is guaranteed to exist in the app's location catalog. Document the synchronization/versioning contract. Do not let staff select arbitrary unrecognized locations.

## 5. Event workflows

### Staff creates an event
1. Staff signs in.
2. Opens Events.
3. Selects Add Event.
4. Enters title, optional description, start/end date and time.
5. Selects a location from the canonical location list.
6. Saves as draft or publishes.
7. Backend validates and stores it.
8. Mobile clients retrieve the newly published event.

### Visitor finds an event
1. Opens app.
2. Sees today's/upcoming published events.
3. Opens event details.
4. Sees the location and “Get directions.”
5. Chooses starting point.
6. App calculates and displays route.

### Time handling
- Store timestamps as timezone-aware timestamps (UTC in Postgres, typically `timestamptz`).
- Render in the church's configured IANA timezone; do not hard-code a guessed timezone.
- Validate `ends_at > starts_at`.
- Decide and document behavior for cancelled, unpublished, past, and all-day events.
- Do not implement recurrence implicitly. If recurrence is added, define timezone, exceptions, and edit-one-vs-series behavior first.

## 6. Security model

- Enable RLS on every table exposed through Supabase APIs.
- Anonymous users can select only published events and public locations needed by the app.
- Staff event mutations require authenticated staff role.
- Separate map-admin permissions from event-editor permissions if map editing is later introduced.
- Never trust a client-provided role or hidden button as authorization.
- Keep secrets in environment configuration; commit only `.env.example` placeholders.
- Do not expose the Supabase service-role key to mobile or browser code.
- Test policies with anonymous, ordinary authenticated, and authorized staff identities.

## 7. Map authoring rules

The church may not have CAD/BIM drawings. The first map can be hand-authored from measurements and a simplified sketch.

A map author should capture:
- building outline and entrance locations
- floors and floor dimensions
- room polygons and labels
- corridors and walkable areas
- doors/openings
- stairs/elevators
- landmarks useful for directions
- accessible paths and restrictions
- connections between buildings

Do not over-model wall thickness or architectural details that do not help wayfinding. Do not infer real geometry from sample fixtures.

Use local x/y coordinates, with a documented origin and units. Keep the coordinate convention consistent (e.g. origin at lower-left, x east/right, y north/up) and handle screen-coordinate inversion in the renderer.

## 8. UX and accessibility

- Prioritize “Today's events,” destination search, and common destinations.
- Use plain-language directions tied to recognizable landmarks.
- Show building and floor clearly.
- Do not rely on color alone to distinguish routes or room categories.
- Provide accessible labels, adequate touch targets, scalable text, and sufficient contrast.
- Offer an accessible route only when the graph contains a verified accessible path.
- Label routes and map data as approximate/unverified until the church validates them.
- Handle loading, empty, network error, offline, stale cache, and no-route states.
- Provide a manual start-location flow; QR codes can be added later as a simple way to preselect a start point.

## 9. Testing checklist

### Map/data
- Every ID is unique.
- Every location references a valid building/floor.
- Every destination resolves to a valid routing node.
- Every routing edge references existing nodes.
- Edge endpoints and connector metadata are valid.
- Geometry is within floor bounds.
- No invalid or self-intersecting polygons if polygon validation is implemented.
- Floor/building connectors are represented explicitly.

### Routing
- Same-floor route.
- Same-building, different-floor route using stairs.
- Same-building, different-floor accessible route using elevator/ramp where available.
- Cross-building route using outdoor connectors.
- No-path case.
- Disconnected graph.
- Avoid inaccessible edges when accessible mode is enabled.
- Correct route segment ordering and floor transitions.

### Events/security
- Anonymous user sees published events only.
- Anonymous user cannot create/update/delete events.
- Authorized staff can create/edit/publish/unpublish/delete.
- Unauthorized authenticated user cannot mutate events.
- Event with invalid time range is rejected.
- Event with unknown/inactive location is rejected.
- Published changes appear in the app without app release.
- Draft/cancelled/past event behavior is tested and documented.

### UI
- Small phone layout.
- Long event titles and room names.
- No events today.
- No search results.
- Backend unavailable.
- Offline with cached data.
- Destination has no valid route.
- Multi-floor route explanation.

## 10. Delivery expectations

For each implementation task:
1. State assumptions and the intended small slice.
2. Make the smallest coherent change.
3. Add or update tests.
4. Run relevant tests, lint, and type checks.
5. Report exact commands and outcomes.
6. Update docs and `.env.example` if setup/configuration changes.
7. List any unresolved decisions or required church-provided information.

Do not claim a real church map or route is accurate until validated on site.

## 11. Decision-led collaboration

The user wants to guide consequential product and domain decisions. When a task shapes types, data structures, or behavior, do not silently choose the contract. Use the `ask_user` tool to elicit preferences as those decisions arise; offer a recommended default and explain its trade-offs. Keep questions focused, batch only closely related decisions, and do not repeat settled choices. If the user declines, choose a simple reversible default, state it, and document it. Never assume church-specific facts.

For the map domain model milestone, also follow `.github/skills/map-domain-model/SKILL.md`.

## 12. TSX file organization

When modifying a `*.tsx` file, organize it in this order:
1. Imports.
2. Styles near the top of the file.
3. Helper functions that live outside the component, after the styles.
4. The main exported component function at the bottom of the file.
