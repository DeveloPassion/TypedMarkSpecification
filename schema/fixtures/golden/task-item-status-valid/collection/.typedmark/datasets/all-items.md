---
specification_version: 0.5.0
dataset: all-items
description: Each item of the only daily note.
row_identity: line
query:
  specification_version: 0.5.0
  note_types: [daily-note]
  rows: items
  select:
    - {kind: item, property: checked, as: done}
    - {kind: item, property: text, as: item}
    - {kind: item, property: line, as: line}
---
