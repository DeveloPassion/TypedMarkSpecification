---
specification_version: 0.2.0
dataset: null-identity
description: The row identity is null for a task without a due date.
row_identity: due
query:
  specification_version: 0.2.0
  note_types: [task]
  select:
    - {kind: field, field: due, as: due}
---
