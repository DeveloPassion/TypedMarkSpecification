---
specification_version: 0.1.0
view: undeclared-field
description: The query selects a field that tasks do not declare.
query:
  specification_version: 0.1.0
  note_types: [task]
  select:
    - {kind: path, as: path}
    - {kind: field, field: owner, as: owner}
presentation:
  layout: table
  fields:
    - {column: path}
---
