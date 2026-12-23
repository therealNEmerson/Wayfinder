# Map Domain Model

The mobile app's map contract is defined in `apps/mobile/src/domain/map.ts`. It
models map data independently of rendering, routing algorithms, and event
services. Geometry describes what can be drawn; only explicit routing edges
describe walkable connections.

## Contract

- `CampusMapData` is a flat, versioned collection of campuses, buildings,
  floors, locations, drawing features, routing nodes, and routing edges.
- Relationships use entity-specific branded string IDs. Location IDs use
  UUID/GUID values and serialize as ordinary strings. IDs stay stable through
  display-name or floor changes and are not reused when an entity becomes inactive.
- `Building` references its `Campus`; `Floor` references its `Building`;
  `Location` references its `Floor` and exactly one destination `RoutingNode`.
  The location and its routing node must refer to the same floor.
- A `Floor` defines coordinate bounds with `widthFeet` and `heightFeet`.
  Coordinates are local to a floor: feet, origin at the top-left, x increasing
  right, and y increasing down. Converting values for a future user-selected
  feet/meters display preference must not change stored map geometry.
- `MapFeature` can contain a point, polyline, or simple polygon, and can link to
  a location for selection. Geometry does not imply a walkable connection.
- Routing nodes are floor-bound. A walkway edge represents an explicit
  same-floor connection. A connector edge identifies stairs, an elevator, a
  ramp, or an outdoor path. Edges are bidirectional in this schema.
- Every routing edge has an accessibility status of `accessible`,
  `inaccessible`, or `unknown`. `unknown` is not a claim that a route is
  accessible; route eligibility policy is outside this model.
- Event records can use the serialized `LocationId` value as `location_id`.
  Renaming a location does not change that reference. Inactive locations remain
  identifiable, so event validation can report a reference to one.

## Validation boundary

TypeScript types describe the contract but do not validate untrusted JSON or
confirm that referenced IDs exist. The planned map-validation milestone will
reject unsupported schema versions, duplicate/missing IDs, invalid entity
references, coordinates outside floor bounds, malformed geometry, and
inconsistent edge endpoints/connector metadata. No runtime validation library
or sample church map data is added in this milestone.

## Deliberate limits

Every `Location` and `RoutingNode` currently belongs to an indoor floor.
Floorless outdoor locations, one-way edges, door-specific geometry, holes in
polygons, routing behavior, and map UI are not part of this first contract.
