---
specification_version: 0.2.0
description: A task with steps and an estimate.
storage: {folder_pattern: Tasks}
extends: record
frontmatter:
  estimate: {type: integer, nullable: true}
  labels: {type: list, items: {type: text}, nullable: true}
  place:
    type: object
    nullable: true
    fields:
      city: {type: text}
  steps:
    type: list
    nullable: true
    items:
      type: object
      fields:
        name: {type: text}
---
