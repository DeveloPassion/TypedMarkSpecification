---
specification_version: 0.5.0
description: A daily note with a checklist.
storage: {folder_pattern: Daily}
frontmatter:
  energy: {type: integer, nullable: true}
  previous: {type: link, format: note_link, nullable: true}
---
