---
specification_version: 0.1.0
automation: age-of-text
description: The due field is a date on tasks but text on memos.
trigger:
  kind: event
  event: note.updated
scope:
  note_types: [task, memo]
when:
  due:
    older_than: P30D
actions:
  - kind: archive_note
---
