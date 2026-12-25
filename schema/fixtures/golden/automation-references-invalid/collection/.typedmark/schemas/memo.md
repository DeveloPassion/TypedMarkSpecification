---
specification_version: 0.1.0
description: A memo with the same field names, without states or dates.
extends: record
storage: {folder_pattern: Memos}
frontmatter:
  status: {type: text, nullable: true}
  due: {type: text, nullable: true}
---
