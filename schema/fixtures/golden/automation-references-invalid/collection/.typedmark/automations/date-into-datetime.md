---
specification_version: 0.2.0
automation: date-into-datetime
description: The trigger date does not fit a datetime field.
trigger:
  kind: event
  event: note.updated
scope:
  note_types: [task]
actions:
  - kind: set_field
    field: closed_at
    value_from: trigger_date
---
