---
specification_version: 0.1.0
view: unknown-board-column
description: The board column names no projected column.
query:
  specification_version: 0.1.0
  note_types: [task]
  select:
    - {kind: path, as: path}
    - {kind: field, field: status, as: status}
    - {kind: field, field: estimate, as: estimate}
    - {kind: field, field: labels, as: labels}
    - {kind: field, field: position, as: position}
presentation:
  layout: board
  fields:
    - {column: path}
  board:
    column: stage
    columns:
      - {value: todo}
---
