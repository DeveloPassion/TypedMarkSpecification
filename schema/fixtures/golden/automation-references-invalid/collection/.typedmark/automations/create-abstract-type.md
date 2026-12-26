---
specification_version: 0.2.0
automation: create-abstract-type
description: A new note of an abstract type.
trigger:
  kind: event
  event: note.updated
scope:
  note_types: [task]
actions:
  - kind: create_note
    note_type: record
---
