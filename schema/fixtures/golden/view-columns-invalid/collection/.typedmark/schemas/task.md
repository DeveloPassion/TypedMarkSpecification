---
specification_version: 0.2.0
description: A task with a fixed position.
storage: {folder_pattern: Tasks}
frontmatter:
  status: {type: text, allowed_values: [todo, done]}
  estimate: {type: number, nullable: true}
  labels: {type: list, items: {type: text}, nullable: true}
  position: {type: number, nullable: true, immutable: true}
---
