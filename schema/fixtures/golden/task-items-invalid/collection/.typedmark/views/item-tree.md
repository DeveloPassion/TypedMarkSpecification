---
specification_version: 0.5.0
view: item-tree
description: A parent link names a note, so the items of one note have no place in a tree.
query:
  specification_version: 0.5.0
  note_types: [daily-note]
  rows: items
  select:
    - {kind: item, property: text, as: item}
    - {kind: field, field: previous, as: previous}
presentation:
  layout: tree
  fields:
    - {column: item}
  tree:
    parent: previous
---
