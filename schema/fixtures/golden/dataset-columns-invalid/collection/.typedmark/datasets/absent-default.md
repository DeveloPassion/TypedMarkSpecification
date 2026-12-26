---
specification_version: 0.2.0
dataset: absent-default
description: The priority has a default, but a note can leave it out.
row_identity: path
query:
  specification_version: 0.2.0
  note_types: [task]
  select:
    - {kind: path, as: path}
    - {kind: field, field: priority, as: priority}
---
