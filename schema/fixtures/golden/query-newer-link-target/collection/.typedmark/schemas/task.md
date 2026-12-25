---
specification_version: 0.1.0
description: A task that relates to tasks and plans.
relationships:
  belongs_to:
    allowed_note_types: {}
  related_to:
    allowed_note_types: {task: {}, plan: {}}
storage: {folder_pattern: Tasks}
---
