---
specification_version: 0.1.0
automation: change-without-states
description: A state change on a field that declares no states for memos.
trigger:
  kind: event
  event: note.updated
  changed:
    status:
      to_state: {done: true}
scope:
  note_types: [task, memo]
actions:
  - kind: archive_note
---
