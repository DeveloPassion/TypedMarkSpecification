---
specification_version: 0.1.0
note_type: legacy
description: A legacy.
storage:
  folder_pattern: legacy
frontmatter:
  parent:
    description: The owner of the note.
    type: link
    format: note_link
    nullable: true
    relationship_kind: belongs_to
relationships:
  belongs_to:
    allowed_note_types:
      task: {}
      legacy: {}
  related_to:
    allowed_note_types: {}
---
