---
specification_version: 0.1.0
dataset: entries
description: Every entry by path.
row_identity: path
query:
  specification_version: 0.1.0
  note_types: [entry]
  select:
    - {kind: path, as: path}
---
