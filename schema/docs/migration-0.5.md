# Migrating to 0.5.0

This non-normative ledger records every compatibility change from the `0.4` line, as
`FND-14` requires for a new compatibility line. The linked pages remain authoritative.
The last edition of the `0.4` line, with its JSON Schemas and golden vectors, stays at
the [0.4.0 tag](https://github.com/DeveloPassion/TypedMarkSpecification/tree/0.4.0).
The classes are those of the [0.1 ledger](migration-0.1.md).

## What a collection must do

Nothing. A collection of `0.4` can stay as it is. A collection that moves sets
`specification_version` to `0.5.0` in the same places as for the
[0.2 line](migration-0.2.md). A collection of `0.1` follows the 0.2 checklist first.

## Changes

| Topic | Class | 0.5.0 text |
| --- | --- | --- |

## Ledger discipline

Every change to the shape or the meaning of a governed artifact adds or updates a row
here in the same commit.
