---
specification_version: 0.2.0
dataset: mixed-definitions
description: The estimate is an integer on tasks and a number on bugs.
row_identity: path
query:
  specification_version: 0.2.0
  note_types: [task, bug]
  select:
    - {kind: path, as: path}
    - {kind: field, field: estimate, as: estimate}
---
