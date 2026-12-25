---
specification_version: 0.1.0
view: repeated-column
description: The path is presented twice.
query:
  specification_version: 0.1.0
  note_types: [task]
  select:
    - {kind: path, as: path}
    - {kind: field, field: status, as: status}
    - {kind: field, field: estimate, as: estimate}
    - {kind: field, field: labels, as: labels}
    - {kind: field, field: position, as: position}
presentation:
  layout: table
  fields:
    - {column: path}
    - {column: status}
    - {column: path}
---
