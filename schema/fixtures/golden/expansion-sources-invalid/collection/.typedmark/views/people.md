---
specification_version: 0.5.0
view: people
description: Every person by path.
query:
  specification_version: 0.5.0
  note_types: [person]
  select:
    - {kind: path, as: path}
presentation:
  layout: table
  fields:
    - {column: path}
---
