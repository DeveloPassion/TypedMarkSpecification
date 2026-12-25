---
specification_version: 0.1.0
view: foreign-board-value
description: The board declares a status that tasks do not allow.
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
    column: status
    columns:
      - {value: todo}
      - {value: blocked}
---
