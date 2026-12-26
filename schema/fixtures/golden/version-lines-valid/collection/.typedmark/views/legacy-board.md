---
specification_version: 0.1.0
view: legacy-board
description: A board of its own line.
query:
  specification_version: 0.1.0
  note_types: [legacy]
  select:
    - {kind: field, field: title, as: title}
    - {kind: field, field: status, as: status}
presentation:
  layout: board
  fields:
    - {column: title}
  board:
    column: status
    columns:
      - {value: open}
      - {value: done}
---
