---
specification_version: 0.5.0
description: A task whose fields have default values.
storage: {folder_pattern: Tasks}
frontmatter:
  status: {type: text, default_value: open}
  labels: {type: list, items: {type: text}, default_value: [home, phone]}
  effort: {type: integer, default_value: 3}
  due: {type: date, nullable: true}
---
