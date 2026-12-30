---
specification_version: 0.5.0
view: note-field
description: The column energy cannot be written.
query:
  specification_version: 0.5.0
  note_types: [daily-note]
  rows: items
  select:
    - {kind: item, property: checked, as: done}
    - {kind: item, property: status, as: status}
    - {kind: item, property: text, as: item}
    - {kind: item, property: line, as: line}
    - {kind: field, field: energy, as: energy}
presentation:
  layout: table
  fields:
    - {column: done, writable: true}
    - {column: energy, writable: true}
---
