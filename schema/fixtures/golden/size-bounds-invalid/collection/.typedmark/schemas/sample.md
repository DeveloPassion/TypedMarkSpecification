---
specification_version: 0.2.0
description: A note with sized fields.
frontmatter:
  code: {type: text, nullable: true, min: 2, max: 3}
  reference: {type: link, format: uri, nullable: true, min: 8}
  steps: {type: list, nullable: true, min: 2, max: 3, items: {type: text}}
  labels: {type: tags, nullable: true, max: 1}
storage: {folder_pattern: Samples}
---
