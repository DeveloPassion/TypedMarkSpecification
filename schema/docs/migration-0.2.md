# Migrating to 0.2.0

This non-normative ledger records every compatibility change from the `0.1` line, as
`FND-14` requires for a new compatibility line. The linked pages remain authoritative.
The last edition of the `0.1` line, with its JSON Schemas and golden vectors, stays at
the [0.1.2 tag](https://github.com/DeveloPassion/TypedMarkSpecification/tree/0.1.2).
The classes are those of the [0.1 ledger](migration-0.1.md).

## What a collection must do

No artifact changes its shape. The JSON Schemas accept the artifacts of both lines,
and the standard extension contracts stay at version `0.1.0`.

1. Set `specification_version` to `0.2.0` in `typedmark.md`, in every governed
   artifact under the metadata directory, and in the queries embedded in them. A tool
   can do this mechanically.
2. Do the same for the queries in content expansions, in notes and templates. An
   embedded query has the version of the note type or the configuration around it
   (`RHT-247`).
3. Validate the collection. Two new errors can appear, and only a person can resolve
   them: a cycle of `belongs_to` or `contains` links, and two files whose names differ
   only in their Unicode form.

A collection does not have to move. A tool can implement both lines, and artifacts of
both can stand in one collection (`FND-7`): the version of each artifact decides which
rules apply to it (`FND-6`, `FND-96`, `FND-97`). A saved view, its query, and its
dataset move together (`CM-420`, `CM-521`), and so does a note type whose notes or
template expand a view or a dataset (`RHT-260`, `RHT-275`). A note without a type has
the version of `typedmark.md` (`RHT-99`), so that file moves with each view or dataset
that such a note expands.

A collection made from systems can move before or after its sources: a difference in
`specification_version` alone is not a local change (`SCE-196`), and an update never lowers it (`SCE-197`).

## Changes

| Topic | Class | 0.2.0 text |
| --- | --- | --- |
| Cycle of `belongs_to` and `contains` links | Breaking, manual | Each note on the cycle has an error (`RHT-304`). Decide which link is wrong. |
| Two files with one logical path | Breaking, manual | The path has an error (`CM-622`). Rename or remove all files but one. |
| Default values on a board | Breaking, tools | A row stands in the column and the lane of its effective value (`CM-623` to `CM-625`). Under `0.1`, a note that omits a field with a default stands in the unmapped column. |
| Root of a cycle in a tree | Breaking, tools | The extra root is a row on the cycle, no longer the first row that appears nowhere (`CM-589`, `CM-592`). A cycle of context rows has a context row as its root. |
| Migration operation on an abstract note type | Breaking, tools | It applies to the notes that inherit the field or the block (`ME-50` to `ME-52`). Under `0.1` it has no defined effect. |
| Template of a replaced schema | Breaking, tools | It does not take part in a composition (`SCE-188` to `SCE-190`). A composition that would pair a schema with the template of an unrelated source stops (`SCE-195`). |
| License files in a composition | Additive | Each source has one folder under `licenses/` (`SCE-191` to `SCE-194`). |
| Inverse links in an edit | Additive | The optional writer contract changes both sides (`ER-19` to `ER-27`). |
| Version that governs a rule | Clarification | The note type decides for a note, `typedmark.md` for the collection and for a composition, and `history.md` for a migration operation (`FND-96`, `FND-97`). |
| Deleted notes and cycles | Clarification | A link from or to a deleted note is not part of a cycle (`RHT-305`). |

## Ledger discipline

Every change to the shape or the meaning of a governed artifact adds or updates a row
here in the same commit.
