---
specification_version: 0.2.0
view: fixed-rank
description: Moves would write an immutable rank.
query:
  specification_version: 0.2.0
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
      - {value: done}
    writable: true
    rank: position
---
