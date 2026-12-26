---
specification_version: 0.2.0
note_type: task
description: A task.
storage:
  folder_pattern: tasks
frontmatter:
  parent:
    description: The owner of the task.
    type: link
    format: note_link
    nullable: true
    relationship_kind: belongs_to
  children:
    description: The parts of the task.
    type: list
    nullable: true
    items:
      type: link
      format: note_link
    relationship_kind: contains
relationships:
  belongs_to:
    allowed_note_types:
      task: {}
      legacy: {}
  related_to:
    allowed_note_types: {}
  contains:
    allowed_note_types:
      task: {}
---
