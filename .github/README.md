# Church Wayfinding — Copilot project instructions

This folder contains GitHub Copilot guidance for building the church campus wayfinding application.

## Files

- `.github/copilot-instructions.md` — repository-wide implementation rules and architectural defaults.
- `.github/agents/church-wayfinding-project-manager.agent.md` — milestone coordination, skill selection, and user decision facilitation.
- `.github/agents/church-wayfinding.agent.md` — a task-focused Copilot agent definition.
- `.github/skills/church-wayfinding/SKILL.md` — detailed project domain, architecture, workflows, security, and testing guidance.
- `.github/skills/map-domain-model/SKILL.md` — decision-led guidance for designing and implementing map domain types and schema.

## How to use

1. Copy these files into the root of your application repository, preserving the `.github` paths.
2. Open the repository in VS Code with GitHub Copilot enabled.
3. Select the `church-wayfinding-project-manager` agent to coordinate milestones, choose relevant skills, and surface decisions for your input.
4. Use the `church-wayfinding-builder` agent for direct implementation tasks or when the project manager delegates a bounded coding slice (if your Copilot client supports custom agents).
5. Replace sample map data with verified church-provided information when available.

## Important assumptions

- The church has two buildings; actual names, floor counts, room names, dimensions, and connections are not yet known.
- The first release uses manually selected starting locations rather than indoor positioning.
- Floor plans are simplified, hand-authored vector geometry unless drawings become available.
- Events are dynamic backend data and must be manageable by church staff without a mobile app update.
- Map geometry can remain developer-managed in the initial MVP; staff event management is the first admin requirement.

These files describe a recommended starting architecture, not a claim that dependencies, services, or licensing terms will remain unchanged. Verify current official documentation and pricing before implementation/deployment.

The mobile app is managed with pnpm. Run app commands from the repository root with `pnpm --dir apps/mobile ...`; `apps/mobile/pnpm-lock.yaml` is the authoritative dependency lockfile.