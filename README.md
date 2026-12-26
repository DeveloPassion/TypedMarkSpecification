# TypedMark Specification

TypedMark is an open specification for typed Markdown note systems.

**Current edition: 0.1.2.** The `0.1` line replaces the earlier
[0.0.1 contract](https://github.com/DeveloPassion/TypedMarkSpecification/tree/f9955555928ab69573d5e8beb376e9e98c3813e2).
The [0.1.0 migration checklist](schema/docs/migration-0.1.md) records every
intentional compatibility change between the two, and the clarifications of [0.1.1](schema/docs/migration-0.1.md#edition-011) and [0.1.2](schema/docs/migration-0.1.md#edition-012).

Read the specification at **<https://developassion.github.io/TypedMarkSpecification/>** — the website is built from the Markdown sources in this repository, which remain the single source of truth. Start with [index.md](index.md) to read it as plain files. Machine-readable JSON Schemas for the governed artifacts live under [schema/](schema/).

## Related repositories

- [TypedMark](https://github.com/DeveloPassion/TypedMark) — the tooling, website, and documentation around the specification
- [TypedMarkExample](https://github.com/DeveloPassion/TypedMarkExample) — a concrete system example built on this specification
- [TypedMarkSystemsMarketplace](https://github.com/DeveloPassion/TypedMarkSystemsMarketplace) — the systems marketplace: hosts systems, a [website](https://developassion.github.io/TypedMarkSystemsMarketplace/) to browse, download, and combine them, and the `marketplace.json` catalog of known systems, whose contract and JSON Schema are defined in this repository
