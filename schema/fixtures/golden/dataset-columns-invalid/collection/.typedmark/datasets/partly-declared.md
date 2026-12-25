---
specification_version: 0.1.0
dataset: partly-declared
description: Only bugs declare a severity, and it is not nullable.
row_identity: path
query:
  specification_version: 0.1.0
  note_types: [task, bug]
  select:
    - {kind: path, as: path}
    - {kind: field, field: severity, as: severity}
---
