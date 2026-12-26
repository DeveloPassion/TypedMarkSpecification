---
specification_version: 0.2.0
view: task-board
description: A board of its own line.
query:
  specification_version: 0.2.0
  note_types: [task]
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
