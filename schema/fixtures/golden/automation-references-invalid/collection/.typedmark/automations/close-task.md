---
specification_version: 0.1.0
automation: close-task
description: The same constructs on fields and types that support them.
trigger:
  kind: event
  event: note.updated
  changed:
    status:
      to_state: {done: true}
scope:
  note_types: [task]
when:
  status:
    state: {done: true}
  due:
    older_than: P30D
actions:
  - kind: set_field
    field: closed_at
    value_from: trigger_datetime
  - kind: set_field
    field: due
    value_from: trigger_date
  - kind: create_note
    note_type: memo
---
