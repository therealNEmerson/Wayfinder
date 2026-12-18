---
name: wayfinding-map-domain-model
description: Collaboratively design and implement the church wayfinding map schema, TypeScript domain types, and data-structure decisions.
---

# Wayfinding Map Domain Model

Use this skill for Phase 1 Milestone 1 and follow-up work that changes the map schema or its core TypeScript types.

## Goal and scope

Create a small, versioned domain model for campus buildings, floors, locations, map geometry, and the walkable routing graph. Keep geometry separate from routing: a drawn shape does not imply a walkable connection.

For the initial model:
- Use stable IDs for relationships.
- Use local indoor coordinates, not latitude/longitude.
- Keep the model independent of screen rendering, event APIs, and a particular database.
- Do not invent church names, room numbers, floor counts, real dimensions, map geometry, or accessibility facts.
- Do not implement sample map content, route calculation, a map UI, Supabase, or event workflows unless the user expands the scope.

Inspect the repository and current implementation plan before editing. Preserve established patterns and avoid introducing a validation library or other dependency without discussing the trade-off.

## Collaborate on design decisions

The user wants to shape the types, data structures, and behavior. Do not silently settle consequential domain decisions. Use the `ask_user` tool to present meaningful choices before encoding them in types, validation, or documentation.

At the start of model design:
1. Briefly summarize what already exists and what this milestone will decide.
2. Identify which choices affect the public data contract or later routing behavior.
3. Offer a recommended default for each choice, explain its consequence in plain language, and invite a custom answer.

Ask focused questions at the point they become relevant. Batch a few closely related decisions into one form, but do not send a long questionnaire covering the whole product at once. Do not ask again for a decision the user has already made. If the user declines or cannot decide, use the simplest reversible default, state it clearly, and record it in the model documentation. Never use a default to fabricate church-specific facts.

### Decisions to elicit

Work through these groups, asking only about choices needed for the current slice:

1. **Identity and hierarchy**
   - Are IDs plain strings, branded TypeScript strings, or another representation?
   - Which entities need explicit IDs and relationships (campus, building, floor)?
   - How should renames, deactivation, and future references preserve identity?
2. **Coordinates and geometry**
   - What units and coordinate origin/axis convention should local floor coordinates use?
   - Which geometry primitives are needed initially (points, lines, room polygons)?
   - Is room geometry only for drawing/selection, or must the model represent details such as doors and openings separately?
3. **Locations and routing**
   - Does each location resolve to one destination node, an anchor point, or another destination representation?
   - How should outdoor locations and locations without a floor be represented?
   - Which connector kinds and accessibility attributes must the routing graph support now?
   - How should vertical and between-building connections be modeled without implying unverified accessible routes?
4. **Schema and validation**
   - How should the schema version be represented and how should unsupported versions be handled?
   - Should runtime validation use a dependency or a small project-owned validator?
   - Which invalid references and geometry constraints must be rejected in this milestone?
5. **Future event linkage**
   - Confirm how stable location IDs will remain compatible with event `location_id` references, without implementing the events backend in this slice.

Do not force decisions about future admin UX, remote map publishing, recurrence, or routing algorithms into this model milestone unless a current type contract requires them.

## Suggested implementation sequence

1. Inspect the repository, plan, package manager, and current TypeScript configuration.
2. Discuss the identity and coordinate foundations before writing types.
3. Propose a small entity/type outline and ask the user to confirm or revise its shape.
4. Discuss location-to-routing resolution, connectors, and accessibility behavior before committing to those fields.
5. Implement the agreed model and document only choices that are not self-evident from the types.
6. Add focused type or validation tests only when validation is in scope; do not invent sample church data.
7. Run the relevant type-check, tests, and lint, then report settled decisions and questions intentionally deferred.

## Exit criteria

- Types cover the agreed entities and relationships with stable IDs.
- Geometry is distinct from walkable routing connections.
- Coordinate convention, schema versioning, and location-to-route resolution are explicit.
- Cross-floor and cross-building links are representable without asserting that any real path exists or is accessible.
- The user's decisions are reflected consistently in types, documentation, and tests.
- No real church data has been fabricated.
