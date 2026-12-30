# Migrating to 0.5.0

This non-normative ledger records every compatibility change from the `0.4` line, as
`FND-14` requires for a new compatibility line. The linked pages remain authoritative.
The last edition of the `0.4` line, with its JSON Schemas and golden vectors, stays at
the [0.4.0 tag](https://github.com/DeveloPassion/TypedMarkSpecification/tree/0.4.0).
The classes are those of the [0.1 ledger](migration-0.1.md).

## What a collection must do

Nothing, for a normal collection. A collection of `0.4` can stay as it is, and a tool can
hold both lines in one collection (`FND-7`). A collection that moves:

1. sets `specification_version` to `0.5.0` in the same places as for the
   [0.2 line](migration-0.2.md); a collection of `0.1` follows the 0.2 checklist first;
2. validates again. A saved view that shows checklist items as a tree needs another layout
   (`ITM-18`). Each other new finding comes from the changes of wikilinks: one with an escaped
   pipe, with spaces around its target, or with a name that ends in `.md` now reaches the note that
   it names. That note can be of a type that the field or the relationship does not admit, or one
   too many, and it can close a cycle or lack the link back (`inverse_mismatch`). Two notes can also have the
   name, so the link is ambiguous. Correct the link then;
3. refreshes the expansions that read such links or default values, because their text can be
   out of date (`expansion_drift`).

The collection must declare `0.5.0` in `typedmark.md` before an update that relies on its own name for the metadata
directory (`FND-97`).

No file has to change its shape, and the standard extension contracts stay at version `0.1.0`.

## Changes

| Topic | Class | 0.5.0 text |
| --- | --- | --- |
| Wikilinks with an escaped pipe, or with spaces around the target | Breaking, manual | A backslash directly before the first pipe belongs to the separator, and white space around the target does not count ([Link Parsing](../../note-links.md#link-parsing), `NL-10`, `NL-43`). Such a link reached no note, and now reaches the note that it names, so its field or relationship can have a new finding. A link with a display text no longer reaches a note whose file name ends with a backslash; write a Markdown link to it. A link by name no longer reaches a note whose name starts or ends with white space, such as the file `Hub .md`: write a path with the extension, or a Markdown link. The space before the `#` of an anchor still belongs to the target, so a link with one there still reaches nothing. |
| Filters on a field that a note omits | Clarification | `equals`, `regex`, `contains_any`, and `contains_all` read the effective value, so a default value can match ([Queries](../../queries.md#boolean-path-and-field-predicates), `CM-332`, `CM-340`, `CM-343`, `CM-344`). `exists` and a projection still read the file. `equals` with null matches a nullable field that the note omits and that has no default (`CM-333`). |
| Expansion of a number that is too large | Clarification | A value of a `number` field without a finite binary64 value makes the expansion fail, and nothing is written ([Content Expansion](../../content-expansion.md#sources-and-rendering), `RHT-117`). An integer in a `number` field is written as its binary64 value, so it can lose digits (`RHT-116`). One that needs all of its digits belongs in a field of the type `integer`. |
| Link of a `note_field` expansion | Breaking, tools | Collections do not change. A tool that claims the optional writer contract now also rewrites the link in the start marker, when a note gets another path or name, or when a new note would take the link, and lists it before a deletion ([Edits and Renames](../../edits-and-renames.md#renames-and-moves), `ER-49`). |
| Another name for the metadata directory than the system has | Relaxing | A collection keeps its own `metadata_directory` when one of its systems is updated or added ([Composition Merge Semantics](../../systems-composition-evolution.md#composition-merge-semantics), `SCE-198`). Before, a different name stopped the update, and it still does while the collection declares an older line. Sources that are composed into a new collection still need one name (`SCE-58`). |
| Status of a checklist item | Additive | A writer can change the one character between the brackets, only in the text that it read ([Task Items](../../items.md#changing-a-status), `ITM-20` to `ITM-24`). A saved view allows it with `writable: true` on a presented `status` or `checked` column (`CM-626`, `ITM-18`, `CM-523`). Without that key, each view stays read-only as before. The view must declare `0.5.0`: an older one with the key is invalid (`CM-413`). |
| Tree of checklist items | Breaking, manual | A saved view with `rows: items` cannot have the layout `tree` ([Task Items](../../items.md#item-predicates-and-projections), `ITM-18`). A parent link names a note and not an item, so no rule said where the items of one note go, and tools could leave some out. Use a table, a list, or a board. A view that declares an older line stays valid. |
| Wikilinks by name with the extension `.md` | Breaking, manual | `[[Hub.md]]` reaches a note with that file name when no `id` and no name without the extension matches ([Target Resolution](../../note-links.md#target-resolution), `NL-18`, `FDR-163`). Such a link reached nothing, and can now have a new finding, also for two notes with that name. One that reached a note through an alias such as `Hub.md` can now reach the note with that file name; write a path to keep the other one. A rename keeps the extension (`ER-8`). |
| Target of a rewritten link | Clarification | A link by name, `id`, or alias that must be rewritten gets the file name of the note, or a path when that name does not reach it, in a field with `targets` also for a reader that does not know them ([Edits and Renames](../../edits-and-renames.md#renames-and-moves), `ER-9`). A path gets the extension `.md` when it does not reach the note without it, as for a note with the name `AGENTS.md` (`ER-8`). Before, no text was right for such a link, so a tool had to refuse the rename. |
| One character as the status of an item | Clarification | It is one Unicode code point as the file stores it ([Task Items](../../items.md#task-items), `ITM-6`). A line with an emoji of two code points in the brackets is not a task item. |

## Ledger discipline

Every change to the shape or the meaning of a governed artifact adds or updates a row
here in the same commit.
