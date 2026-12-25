---
specification_version: 0.1.0
view: repeated-board-value
description: The numbers 1 and 1.0 are equal.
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
    column: estimate
    columns:
      - {value: 1}
      - {value: 1.0}
---
