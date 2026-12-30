# TypedMark Specification

TypedMark is an open specification for typed Markdown note systems.

**Current edition: 0.5.0.** It lets a view tick a checklist item, and settles how links
in tables are read. A collection of `0.4` can
stay as it is. The last editions of the former lines stay readable at the tags
[0.4.0](https://github.com/DeveloPassion/TypedMarkSpecification/tree/0.4.0),
[0.3.0](https://github.com/DeveloPassion/TypedMarkSpecification/tree/0.3.0),
[0.2.0](https://github.com/DeveloPassion/TypedMarkSpecification/tree/0.2.0)
and [0.1.2](https://github.com/DeveloPassion/TypedMarkSpecification/tree/0.1.2).
The [0.5.0](schema/docs/migration-0.5.md), [0.4.0](schema/docs/migration-0.4.md), [0.3.0](schema/docs/migration-0.3.md), and [0.2.0](schema/docs/migration-0.2.md)
migration checklists say what a collection of an older line must do, and the [0.1 ledger](schema/docs/migration-0.1.md) records the
changes before it.

Read the specification at **<https://developassion.github.io/TypedMarkSpecification/>** — the website is built from the Markdown sources in this repository, which remain the single source of truth. Start with [index.md](index.md) to read it as plain files. Machine-readable JSON Schemas for the governed artifacts live under [schema/](schema/).

## Related repositories

- [TypedMark](https://github.com/DeveloPassion/TypedMark) — the tooling, website, and documentation around the specification
- [TypedMarkExample](https://github.com/DeveloPassion/TypedMarkExample) — a concrete system example built on this specification
- [TypedMarkSystemsMarketplace](https://github.com/DeveloPassion/TypedMarkSystemsMarketplace) — the systems marketplace: hosts systems, a [website](https://developassion.github.io/TypedMarkSystemsMarketplace/) to browse, download, and combine them, and the `marketplace.json` catalog of known systems, whose contract and JSON Schema are defined in this repository
