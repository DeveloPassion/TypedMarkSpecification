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
2. validates again. Only the changes of wikilinks can give a new finding: one with an escaped
   pipe, with spaces around its target, or with a name that ends in `.md` now reaches the note that
   it names. When that note is of a type that the field or the relationship does not admit, or is one too many,
   correct the link.

No file has to change its shape, and the standard extension contracts stay at version `0.1.0`.

## Changes

| Topic | Class | 0.5.0 text |
| --- | --- | --- |
| Wikilinks with an escaped pipe, or with spaces around the target | Breaking, manual | A backslash directly before the first pipe belongs to the separator, and white space around the target does not count ([Link Parsing](../../note-links.md#link-parsing), `NL-10`, `NL-43`). Such a link reached no note, and now reaches the note that it names, so its field or relationship can have a new finding. A link with a display text no longer reaches a note whose file name ends with a backslash; write a Markdown link to it. |
| Filters on a field that a note omits | Clarification | `equals`, `regex`, `contains_any`, and `contains_all` read the effective value, so a default value can match ([Queries](../../queries.md#boolean-path-and-field-predicates), `CM-332`, `CM-340`, `CM-343`, `CM-344`). `exists` and a projection still read the file. |
| Expansion of a number that is too large | Clarification | A value of a `number` field without a finite binary64 value makes the expansion fail, and nothing is written ([Content Expansion](../../content-expansion.md#sources-and-rendering), `RHT-117`). An integer that needs all of its digits belongs in a field of the type `integer`. |
| Link of a `note_field` expansion | Breaking, tools | Collections do not change. A tool that claims the optional writer contract now also rewrites the link in the start marker, when a note gets another path or name, or when a new note would take the link ([Edits and Renames](../../edits-and-renames.md#renames-and-moves), `ER-49`). |
| Another name for the metadata directory than the system has | Relaxing | A collection keeps its own `metadata_directory` when one of its systems is updated or added ([Composition Merge Semantics](../../systems-composition-evolution.md#composition-merge-semantics), `SCE-198`). Before, a different name stopped the update. Sources that are composed into a new collection still need one name (`SCE-58`). |
| Status of a checklist item | Additive | A writer can change the one character between the brackets, only in the text that it read ([Task Items](../../items.md#changing-a-status), `ITM-20` to `ITM-24`). A saved view allows it with `writable: true` on a presented `status` or `checked` column (`CM-626`, `ITM-18`, `CM-523`). Without that key, each view stays read-only as before. The view must declare `0.5.0`: an older one with the key is invalid (`CM-413`). |
| Wikilinks by name with the extension `.md` | Breaking, manual | `[[Hub.md]]` reaches a note with that file name when no `id` and no name without the extension matches ([Target Resolution](../../note-links.md#target-resolution), `NL-18`, `FDR-163`). Such a link reached nothing, and can now have a new finding, also for two notes with that name. One that reached a note through an alias such as `Hub.md` can now reach the note with that file name; write a path to keep the other one. A rename keeps the extension (`ER-8`). |

## Ledger discipline

Every change to the shape or the meaning of a governed artifact adds or updates a row
here in the same commit.
