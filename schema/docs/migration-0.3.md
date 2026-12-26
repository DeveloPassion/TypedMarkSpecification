# Migrating to 0.3.0

This non-normative ledger records every compatibility change from the `0.2` line, as
`FND-14` requires for a new compatibility line. The linked pages remain authoritative.
The last edition of the `0.2` line, with its JSON Schemas and golden vectors, stays at
the [0.2.0 tag](https://github.com/DeveloPassion/TypedMarkSpecification/tree/0.2.0).
The classes are those of the [0.1 ledger](migration-0.1.md).

## What a collection must do

Nothing. No rule of the `0.2` line changes, and the new contract also works in a
collection of `0.1` or `0.2` that declares it. A collection that moves sets
`specification_version` to `0.3.0` in the same places as for the
[0.2 line](migration-0.2.md), and no new error can appear. A collection of `0.1`
follows the 0.2 checklist first.

## Changes

| Topic | Class | 0.3.0 text |
| --- | --- | --- |
| Translations of labels, descriptions, and guidance | Additive | Optional extension `typedmark:translations` with artifacts under `translations/` ([Translations](../../translations.md)). |
| `invalid_translation` in `validation_defaults` and reports | Additive | A new category, `error` by default. |

## Ledger discipline

Every change to the shape or the meaning of a governed artifact adds or updates a row
here in the same commit.
