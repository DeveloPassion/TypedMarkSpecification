---
specification_version: 0.2.0
description: A task with an estimate in hours.
storage: {folder_pattern: Tasks}
frontmatter:
  status: {type: text, allowed_values: [open, closed]}
  estimate: {type: integer, nullable: true}
  due: {type: date, nullable: true}
  priority: {type: text, default_value: normal}
  labels: {type: list, items: {type: text}}
---
