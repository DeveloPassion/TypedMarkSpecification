---
title: Task Items
parent: TypedMark
nav_order: 20
audience: tool-authors
---

# Task Items

Audience: tool authors implementing queries over checklist items inside note bodies, and views that change their status.

Authoritative for:

- the `typedmark:items` extension and its `rows: items` query mode
- task-item recognition in note bodies and the item properties, including the notes an item links to
- `item` predicates and projections, and the order of item rows
- writes of the status of an item

See also:

- [Queries](queries.md): the portable query descriptor, predicates, projection, and ordering
- [Datasets and Views](datasets-and-views.md): reusable results and presentation
- [Relationships, Headings, Templates, and Content Expansion](relationships-headings-and-templates.md#heading-rules): heading detection and heading text
- [Extensions](extensions.md#standard-contracts): declaration and dependencies
- [Note Links](note-links.md): link resolution behind an item's `links`
- [Edits and Renames](edits-and-renames.md): how a write leaves the rest of the collection as it was

The unit of typing stays the note. Checklist lines such as `- [ ] Call the
printer` are not typed and get no identity through this contract. A query can
return one row per checklist item, so a tool can list
the open items of every daily note or every project without a vendor query
language. A tool can also change the status of an item, and nothing else of it. Items are recognized with the same CommonMark parse that finds
headings and links, and each row carries the note it belongs to, so note
predicates and projections keep working.

## Item Rows

A query chooses its row source with `rows`. The default, `notes`, keeps one row
per managed note. With `items`, every note that passes the note-type filter
contributes one row per task item in its body, and the rest of the evaluation
runs on those rows. This query lists the open items of daily notes with the
heading each item sits under:

<!-- typedmark-example: artifact=query -->
```json
{
  "specification_version": "0.5.0",
  "note_types": ["daily-note"],
  "rows": "items",
  "where": {"kind": "item", "property": "checked", "operator": "equals", "value": false},
  "select": [
    {"kind": "path", "as": "note"},
    {"kind": "item", "property": "heading", "as": "section"},
    {"kind": "item", "property": "text", "as": "item"}
  ]
}
```

Rules:

- `ITM-1` A portable query descriptor MAY contain `rows`, which MUST be `notes` or `items` when present and defaults to `notes`.
- `ITM-2` With `rows: items`, every candidate that passes top-level note-type filtering MUST contribute one item row per task item in its body, in document order, and a candidate without task items contributes no row.
- `ITM-3` Item rows MUST pass through predicate filtering, projection, ordering, limiting, and grouping in the sequence of `CM-315`, each item row being one result row.
- `ITM-4` On an item row, `path`, `note_type`, `field`, and `mapped_field` projections and `path`, `field`, and `relationship` predicates MUST read the item's note.
- `ITM-5` A governed artifact or body surface that embeds a query with `rows: items` MUST declare `typedmark:items`.

## Task Items

A task item is a list item whose first line starts with a bracketed status
character. Any single character is a status, as editors use `[/]` for started
or `[-]` for cancelled. A space means open and anything else means checked.
Many emoji are one code point, but some are two, such as a pause sign with a variation
selector. A line with such a sign in the brackets is not a task item.
Items nested in other items or in block quotes count; lines in code blocks do
not. In this note body, the three list lines are task items and the line in
the fenced code block is not:

<!-- typedmark-example: body: Note body with nested and custom-status task items. -->
````markdown
## Today

- [ ] Call the printer
  - [x] Find the invoice number
- [/] Draft the newsletter

```text
- [ ] Inside a fenced code block
```
````

Rules:

- `ITM-6` A task item MUST be a list item under CommonMark 0.31.2 block structure whose first line of content begins with `[`, exactly one Unicode code point, as the file stores it, other than `]` or a line ending, and `]`, followed by a space, a tab, or the end of that line.
- `ITM-7` Only the note body MUST be parsed for task items, and list items that the block structure places inside code blocks or HTML blocks MUST NOT be task items.
- `ITM-8` An item's `status` MUST be its bracketed character, and its `checked` MUST be `false` exactly when that character is a space.
- `ITM-9` An item's `text` MUST be the remainder of its first line after the closing bracket and the whitespace that follows it, without trailing whitespace, as unrendered Markdown source.
- `ITM-10` An item's `line` MUST be the 1-based number of its first line in the note file, counting frontmatter lines.
- `ITM-11` An item's `parent_line` MUST be the `line` of the nearest task item that contains it, or null, and its `depth` MUST be the number of task items that contain it.
- `ITM-12` An item's `heading` MUST be the heading text, under `RHT-47` and `RHT-56`, of the nearest heading before the item in document order, or null when there is none.
- `ITM-19` An item's `links` MUST list, once each and in order of first appearance, the normalized collection-relative paths of the managed notes that the internal note links in its `text` resolve to under [Note Links](note-links.md), omitting unresolved and ambiguous links and links to assets.

## Item Predicates and Projections

An `item` predicate or projection names one item property. The properties
behave like fields of a fixed type, so they compare, match, and order under the
rules for those types. `links` holds the notes an item mentions,
so a project can list the open items that link to it:

<!-- typedmark-example: fragment: Item predicate selecting started or open items that link to one project. -->
```json
{
  "kind": "all",
  "predicates": [
    {"kind": "item", "property": "status", "operator": "regex", "value": "[ /]"},
    {"kind": "item", "property": "links", "operator": "contains_any", "value": ["Projects/Launch.md"]}
  ]
}
```

Rules:

- `ITM-13` An `item` predicate MUST contain `property`, `operator`, and `value`, and an `item` projection MUST contain `property` and `as`; `property` MUST be `text`, `status`, `checked`, `line`, `depth`, `parent_line`, `heading`, or `links`.
- `ITM-14` `item` predicates and projections MUST be used only in a query with `rows: items`.
- `ITM-15` `text`, `status`, and `heading` MUST behave as `text` fields, `checked` as a `checkbox` field, `line`, `depth`, and `parent_line` as `integer` fields, and `links` as a `list` field of `text` items, with `parent_line` and `heading` nullable and every other property non-null.
- `ITM-16` An `item` predicate's `operator` MUST be `equals`, `regex`, or an ordering operator on every property but `links`, and `contains_any` or `contains_all` with normalized collection-relative note paths on `links`, evaluated under `CM-332` through `CM-344` and `CM-401` for its property's type, with `regex` used only on `text`, `status`, and `heading`.
- `ITM-17` Item rows with equal values for every `order_by` entry and the same path MUST be ordered by ascending `line`, and an omitted `order_by` MUST order item rows by path and then by ascending `line`.
- `ITM-18` Item projections MUST be read-only, except a presented `status` or `checked` under `CM-626` in [Datasets and Views](datasets-and-views.md#saved-views), and a saved view whose query uses `rows: items` MUST NOT have the layout `tree` and MUST NOT set the `writable` of its board, calendar, or timeline to `true`.

## Changing a Status

A person can tick an item in a view, and the tool then writes one character into the
note. This view of open items lets people do that, because its column `done` is
`writable`:

<!-- typedmark-example: artifact=view -->
```markdown
---
specification_version: 0.5.0
view: open-items
description: Open items of the daily notes, to tick here.
query:
  specification_version: 0.5.0
  note_types: [daily-note]
  rows: items
  where: {kind: item, property: checked, operator: equals, value: false}
  select:
    - {kind: item, property: checked, as: done}
    - {kind: item, property: text, as: item}
    - {kind: path, as: note}
presentation:
  layout: table
  fields:
    - {column: done, label: Done, writable: true}
    - {column: item, label: Item}
    - {column: note, label: Note}
---
```

An item has no identity of its own, and none is written into the note. A tool knows it by
its place in one text. When the note got another text in the meantime, the tool shows the
new rows and the person ticks again. A search could tick the wrong one of two equal
lines. A tick changes the line as follows:

| Line before | `checked` gets `true` | `checked` gets `false` |
| --- | --- | --- |
| `- [ ] Call Ana` | `- [x] Call Ana` | no write |
| `- [x] Call Ana` | no write | `- [ ] Call Ana` |
| `- [/] Call Ana` | no write | `- [ ] Call Ana` |

A status such as `/` or `-` counts as checked (`ITM-8`). To clear it gives a space, as for
`x`, and to check it changes nothing, so a tick never replaces a status that says more. A
person who wants `x` there changes the `status`. An opening bracket, a backslash, or a backtick as the status could
turn later text of the line into a link or code, so no writer sets one. An item in the region of an `auto` or
`manual` expansion is a copy, and stays read-only (`RHT-160`). The text of an item, new items, moves, and
removals are not in this contract. Neither are ids, inline fields, and schemas for
items: a line that needs them can be a note.

Rules:

- `ITM-20` A writer MAY change the `status` of a task item, also in a note whose type declares an older line, and the new status MUST be one character that `ITM-6` allows, other than `[`, `\`, and a backtick.
- `ITM-21` The writer MUST name the item by the path of its note, a digest of all bytes of the note file that it read, and the item's `line`.
- `ITM-22` When the note file is gone or has other bytes than the digest names, or no task item starts on that `line`, the writer MUST write nothing and report why, and MUST NOT look for the item elsewhere.
- `ITM-23` The change MUST replace only the character between the brackets and leave every other byte of the body, except in the regions that `ER-47` refreshes, and it is an edit of the note to which `MN-303`, `FDR-69`, `ER-1` to `ER-6`, `ER-14`, and `ER-47` apply.
- `ITM-24` Writing `checked` MUST write the status `x` for `true` on an unchecked item and a space for `false` on a checked item, and MUST write nothing when the item has that `checked` value already.
