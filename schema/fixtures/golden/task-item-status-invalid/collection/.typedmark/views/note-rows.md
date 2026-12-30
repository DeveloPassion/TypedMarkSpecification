---
specification_version: 0.5.0
view: note-rows
description: A field of a note row.
query:
  specification_version: 0.5.0
  note_types: [daily-note]
  select:
    - {kind: field, field: energy, as: energy}
presentation:
  layout: table
  fields:
    - {column: energy, writable: true}
---
