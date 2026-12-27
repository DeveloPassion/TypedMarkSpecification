# Migrating to 0.4.0

This non-normative ledger records every compatibility change from the `0.3` line, as
`FND-14` requires for a new compatibility line. The linked pages remain authoritative.
The last edition of the `0.3` line, with its JSON Schemas and golden vectors, stays at
the [0.3.0 tag](https://github.com/DeveloPassion/TypedMarkSpecification/tree/0.3.0).
The classes are those of the [0.1 ledger](migration-0.1.md).

## What a collection must do

Nothing. Every collection that conforms to `0.3` also conforms to `0.4`. A collection
that moves sets `specification_version` to `0.4.0` in the same places as for the
[0.2 line](migration-0.2.md). A collection of `0.1` follows the 0.2 checklist first.

## Changes

| Topic | Class | 0.4.0 text |
| --- | --- | --- |
| Titles that a file name cannot hold | Additive | `{field:safe}` in a storage pattern replaces or removes those characters ([Storage Rules](../../note-type-schemas.md#storage-rules), `NTS-127`, `NTS-200`, `NTS-201`). |
| Creation, hard deletion, and text under a heading | Breaking, tools | Collections do not change. A tool that claims the optional writer contract now also covers the links of a new note, the links to a deleted one, the place of added text, and the refresh of expansions on every write ([Edits and Renames](../../edits-and-renames.md#creating-a-note), `ER-28` to `ER-48`). |
| Values that an edit completes | Clarification | `ER-6` names the write times and derived values that an edit stores without an assignment. |
| What refreshes `updated_at` | Clarification | A rename or move refreshes it, and a link rewritten to keep its target or a refreshed expansion does not ([Core fields](../../managed-notes-and-properties.md#core-defined-frontmatter-field-names), `MN-303`). |
| A derived date part whose source is not valid | Clarification | A writer keeps the stored part, and the stored part has no result under `FDR-298` ([Expressions](../../expressions.md), `FDR-299`). |
| `immutable` inside the items of a list | Relaxing | It has no effect there, because an item has no identity ([Authoring](../../authoring.md), `FDR-98`). |
| Errors that stop an automation run | Relaxing | A run stops for an error that it adds, and no longer for one that the collection had before, except an invalid automation rule ([Automation Runtime](../../automation-runtime.md), `MN-178`, `MN-236`). |

## Ledger discipline

Every change to the shape or the meaning of a governed artifact adds or updates a row
here in the same commit.
