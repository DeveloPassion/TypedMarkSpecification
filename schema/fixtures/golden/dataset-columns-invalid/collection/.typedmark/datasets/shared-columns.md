---
specification_version: 0.1.0
dataset: shared-columns
description: One identical column, and one nullable column that only tasks declare.
row_identity: path
query:
  specification_version: 0.1.0
  note_types: [task, bug]
  select:
    - {kind: path, as: path}
    - {kind: field, field: status, as: status}
    - {kind: field, field: due, as: due}
---
