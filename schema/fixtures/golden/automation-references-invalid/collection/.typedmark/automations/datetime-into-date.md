---
specification_version: 0.1.0
automation: datetime-into-date
description: The trigger datetime does not fit a date field.
trigger:
  kind: event
  event: note.updated
scope:
  note_types: [task]
actions:
  - kind: set_field
    field: due
    value_from: trigger_datetime
---
