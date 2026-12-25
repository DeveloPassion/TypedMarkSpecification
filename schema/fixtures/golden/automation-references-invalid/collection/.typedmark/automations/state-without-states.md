---
specification_version: 0.1.0
automation: state-without-states
description: The status field of memos declares no states.
trigger:
  kind: event
  event: note.updated
scope:
  note_types: [task, memo]
when:
  status:
    state: {done: true}
actions:
  - kind: archive_note
---
