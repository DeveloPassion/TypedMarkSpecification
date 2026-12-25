---
specification_version: 0.1.0
automation: scope-abstract-type
description: A scope naming an abstract type.
trigger:
  kind: event
  event: note.updated
scope:
  note_types: [record]
actions:
  - kind: archive_note
---
