# GitHub Copilot instructions — Church Wayfinding

## Product context
Build a low-cost, cross-platform indoor wayfinding app for a church campus with two buildings. The primary user is a visitor unfamiliar with the campus. The core task is: find an event or destination, choose/confirm a starting point, and receive a clear route to the correct room or place.

The application must also support live events managed by church staff. Staff must be able to create, edit, publish, unpublish, and delete events without a developer rebuilding or releasing the mobile app.

Do not invent church names, building names, room numbers, floor counts, event data, addresses, or floor-plan geometry. Use clearly labeled sample/seed data until the church supplies real information.

## Product principles
- Optimize for first-time visitors, not GIS experts.
- Make destination search and event discovery more prominent than the map itself.
- Keep directions understandable in plain language and visually clear.
- Treat map geometry/routing and live event content as separate concerns.
- Keep recurring costs and vendor lock-in low.
- Work offline for the core map and routing once the app has loaded its map data; live event data requires connectivity unless a cached copy is available.
- Do not add indoor GPS, BLE beacons, Wi-Fi positioning, AR, voice navigation, push notifications, or 3D maps to the initial MVP.
- Do not require architectural drawings. Support hand-authored simplified floor geometry. If CAD/PDF drawings become available, treat them as references to trace/import later.
- Prefer accessible routes where possible and make accessibility constraints explicit in the routing model.

## Baseline technical direction
Use this as the default unless repository evidence or a documented technical constraint justifies a change:
- Mobile: React Native + TypeScript. Prefer Expo for the initial development workflow, but verify current Expo/React Native compatibility before adding native dependencies.
- Indoor rendering: `react-native-svg` or another lightweight vector renderer for custom, local floor plans. The initial app does not need a geographic basemap.
- Map data: versioned JSON/TypeScript schema with local building/floor geometry and routing graph. Use a project-owned schema inspired by common indoor mapping concepts; do not claim strict OpenStreetMap/GeoJSON compliance unless actually implemented.
- Routing: a small, tested A* or Dijkstra implementation over a graph of walkable connections. Use Dijkstra if heuristic correctness is uncertain; correctness is more important than optimization for a small church map.
- Backend: Supabase (PostgreSQL, Auth, and generated/client APIs) for events and staff access. Keep secrets server-side and use Row Level Security.
- Staff admin: a small responsive React/TypeScript web app, preferably sharing types and validation with the mobile app.
- No separate backend server is required for the first version if Supabase policies and client access safely support the use cases.
- Keep map data local in the app for the earliest prototype, but design stable IDs and a versioned schema so it can later be fetched remotely without changing the routing model.

Do not add MapLibre solely for indoor floor plans. Reconsider it only if a real outdoor geographic map becomes a requirement. Avoid introducing a paid mapping SDK or subscription without explicit approval.

## Core domain model
Use stable IDs, not display names, as relationships.

Expected concepts:
- Campus
- Building
- Floor
- Location (room, restroom, entrance, lobby, worship space, outdoor point, landmark, etc.)
- RoutingNode
- RoutingEdge
- Event
- Staff user / role

An event references a `location_id`; it must not store only free-text location names. A location resolves to a building/floor and to the map/routing destination. Events can therefore power both event listings and directions.

Map geometry and routing graph are related but distinct:
- Geometry describes what is drawn and selected.
- The routing graph describes where a person can walk and how spaces connect.
- Do not route through room polygons or walls just because they are visually adjacent.
- Doors/openings and walkable connections must be represented explicitly.
- Multi-floor and inter-building routes require explicit connectors (stairs, elevator, accessible outdoor path, entrance/exit links).

## Event behavior
- Staff can manage events through the web admin; visitors can read published events from the mobile app without signing in.
- Events have title, description, start/end timestamps, publication status, and a required location reference unless the product requirement explicitly permits an online/off-site event.
- Store timestamps consistently (UTC in the database; render in the church's configured local timezone).
- Handle recurring events only if explicitly scoped; do not silently invent recurrence semantics.
- Prevent or clearly report invalid time ranges and deleted/inactive locations referenced by events.
- Published event changes should appear in the app on refresh without a mobile app release.
- Use sensible loading, empty, offline, and error states. Cache last-fetched published events if practical, but clearly indicate stale data when relevant.
- Never expose unpublished/draft events to anonymous visitors.

## Security and privacy
- Enable Supabase Row Level Security on every exposed table.
- Anonymous/mobile visitor access is read-only and limited to published events and the minimum location data needed by the app.
- Only authenticated, authorized staff may create/update/publish/delete events.
- Do not put Supabase service-role keys or other secrets in mobile or browser bundles.
- Use least-privilege roles. Do not rely only on hiding admin UI controls for authorization.
- Validate inputs both client-side and through database constraints/policies where appropriate.
- Avoid collecting visitor identity or location tracking. The MVP uses a manually selected starting point or QR-code-derived start point; it does not track a visitor.

## Engineering practices
- Inspect the existing repository before choosing structure or replacing dependencies.
- Implement in small, working increments. Keep the app runnable after each increment.
- In `*.tsx` files, keep imports first, styles near the top, helper functions outside the component after the styles, and the main exported component function at the bottom.
- Use strict TypeScript where practical; avoid `any` unless justified.
- Share domain types and validation between mobile/admin where feasible.
- Add unit tests for routing, map validation, event validation, and permission-sensitive behavior.
- Include representative tests for disconnected graphs, inaccessible edges, floor transitions, and cross-building routes.
- Provide clear setup instructions and environment-variable examples without real secrets.
- Do not fabricate API keys, Supabase project IDs, church details, or map coordinates.
- Keep dependencies minimal. Explain any new dependency and its licensing/maintenance implications.
- Do not make broad unrelated refactors.
- When uncertain, document the assumption and choose the simplest reversible implementation.

## Definition of done
A feature is not done merely because it compiles. Verify:
- TypeScript/build checks pass.
- Relevant tests pass.
- Empty/loading/error/offline states are handled.
- Visitor and staff permissions are enforced at the data layer.
- The UI works at phone-sized widths and supports accessible labels/touch targets.
- No secrets are committed.
- Documentation is updated when setup, schema, or workflows change.
