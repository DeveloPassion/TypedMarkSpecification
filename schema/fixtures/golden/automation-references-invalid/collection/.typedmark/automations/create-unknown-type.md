---
specification_version: 0.2.0
automation: create-unknown-type
description: A new note of a type that does not exist.
trigger:
  kind: event
  event: note.updated
scope:
  note_types: [task]
actions:
  - kind: create_note
    note_type: meeting
---
