---
specification_version: 0.2.0
description: A task whose status declares lifecycle states.
extends: record
storage: {folder_pattern: Tasks}
frontmatter:
  status:
    type: text
    allowed_values: [todo, done]
    states:
      done: {done: true}
  due: {type: date, nullable: true}
  closed_at: {type: datetime, nullable: true}
---
