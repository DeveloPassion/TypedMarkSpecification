# Agent Guidance

## What this repository is

This repository contains the **TypedMark specification** — an open specification for
typed Markdown note systems. It is a normative document set, not an application:
the Markdown pages at the root are the specification itself, published as a website
via Jekyll (`_config.yml`).

Before doing any work here, you MUST read:

1. [README.md](README.md) — entry point
2. [manifesto.md](manifesto.md) — why TypedMark exists; the intent every change must serve
3. [index.md](index.md) — the reading path through the specification pages

When working on a specific area, read the authoritative page for that concern (the
artifact map in [foundations.md](foundations.md) says which page owns what). Each
governed concern is authoritative in exactly one place — never restate a rule on a
second page; link to the authoritative page instead.

## Layout

- `*.md` at the root — the specification pages (the single source of truth)
- `schema/json-schema/` — machine-readable JSON Schemas for the governed artifacts
- `schema/fixtures/` — valid / invalid-shape / invalid-semantic fixtures
- `schema/docs/schema-boundary.md` — what the schemas enforce vs. the semantic layer
- `docs/` — the website builder (`bun run build-site`). It renders the actual
  root spec files into `dist/` and is deployed by `.github/workflows/pages.yml`.
  NEVER copy spec content into `docs/`; the website must always render the
  sources.

Repository scripts are TypeScript run with Bun (`bun install` once, then
`bun run <script>`); do not add Python or shell scripts.

## Related repositories

- [TypedMark](https://github.com/DeveloPassion/TypedMark) — the tooling,
  website, and documentation around the specification
- [TypedMarkExample](https://github.com/DeveloPassion/TypedMarkExample) — a
  concrete system example built on this specification
- [TypedMarkSystemsMarketplace](https://github.com/DeveloPassion/TypedMarkSystemsMarketplace) —
  the systems marketplace: it hosts systems, a website under `docs/` (https://developassion.github.io/TypedMarkSystemsMarketplace/) to browse,
  download, and compose them, and the `marketplace.json` catalog listing all
  known systems (in that repository or in others). The companion catalog
  contract currently lives in `marketplace-catalog.md`, with its JSON Schema
  in `schema/json-schema/marketplace.schema.json`.

This repository holds only the specification and its schema layer; tooling,
example-system, and marketplace work belongs in those repositories.

## Hard rule: schemas stay aligned with the specification

The prose specification is the single source of truth. The JSON Schemas under
`schema/json-schema/` mirror it and MUST never drift:

- **Any change to a governed artifact's shape in the prose (new key, removed key,
  changed enum, changed constraint) MUST update the JSON Schemas and the fixtures
  in the same commit.**
- After any schema or fixture change, run `bun run validate-fixtures`
  and make sure it passes before committing.
- Schemas MUST NOT introduce or relax rules on their own; if a rule cannot be
  expressed in JSON Schema, list it in `schema/docs/schema-boundary.md` instead.

## Hard rule: every compatibility change has a ledger entry

`schema/docs/migration-0.1.md` is the compatibility ledger for the current
compatibility line (`FND-14`). Any change to a governed artifact's shape or
meaning MUST add or update its row there, classified as breaking (automatic,
manual, regenerate, tools), relaxing, clarification, or additive, in the same
commit.

## Conventions

- Normative language uses RFC 2119/8174 keywords (`MUST`, `SHOULD`, `MAY`);
  see [foundations.md](foundations.md). Examples are illustrative unless stated
  otherwise.
- Commits follow Conventional Commits with the `(all)` scope, lowercase summaries,
  e.g. `feat(all): added support for logical deletion`. Reference GitHub issues
  with `Closes #NN` in the body when a commit resolves one.
- Do not add `Co-authored-by` trailers to commits created in this repository.
- Spec work is tracked in GitHub issues; check existing issues before filing new
  ones, and cross-reference related issues.

## Specification style

- One normative statement per rule bullet; normative keywords appear only
  inside `Rules:` lists, never in prose paragraphs.
- Every rule bullet carries a stable identifier chip, e.g. `` `CM-12` ``.
  `scripts/rule-registry.json` records each prefix's default owning page and
  highest allocated number (`last`); increase `last` when allocating new IDs,
  never decrease it or fill an old gap. A moved rule keeps its original ID:
  record its new owning page in `relocations`. Record removed IDs permanently
  in `retired` with a reason instead of reusing them. New prefixes also need
  support in the validation-report schema. `bun run lint-rule-ids` MUST pass.
- Each page opens with a compact preamble: an `Audience:` line, an
  `Authoritative for:` list, and a `See also:` list. Pages declare
  `audience: essentials | advanced | tool-authors` in their frontmatter. The
  overview (`index.md`), Manifesto, Getting Started, and Quick Reference are
  exceptions: they omit `Authoritative for:` because they define no normative
  concern.
- Lead each major section with a short narrative paragraph before the
  rule list, and give every major section at least one example.
- Artifact-shaped example blocks in the spec pages are validated against
  the JSON Schemas by `bun run validate-fixtures`; keep them valid. Classify
  every YAML, JSON, or Markdown example with the non-rendered annotation
  described in [Schema Boundary](schema/docs/schema-boundary.md#specification-example-annotations).
  Intentional fragments and note/template bodies need an explicit reason.
- Getting Started and Quick Reference are non-normative and must say so.

## Repository tooling

`bun run test` runs the tooling regression tests with Bun's built-in runner.
Its explicit source directories exclude copies published under `dist/`.
Run the targeted tests when changing a script, as well as its normal repository
command. CI runs the regression suite before the fixture, rule-ID, and site gates.
The rule linter checks registered ownership, allocation gaps, retirements, and
live rule references; the registry is maintenance metadata, not a second source
of normative rule text.
