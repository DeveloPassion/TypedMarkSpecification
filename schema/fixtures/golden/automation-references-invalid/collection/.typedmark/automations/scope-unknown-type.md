---
specification_version: 0.2.0
automation: scope-unknown-type
description: A scope naming a type that does not exist.
trigger:
  kind: event
  event: note.updated
scope:
  note_types: [meeting]
actions:
  - kind: archive_note
---
