---
specification_version: 0.2.0
view: read-only-rank
description: A board that writes nothing can use an immutable rank.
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
    rank: position
---
