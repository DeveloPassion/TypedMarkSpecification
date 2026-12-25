---
specification_version: 0.1.0
description: Valid neighbours of the invalid definitions.
storage: {folder_pattern: ""}
frontmatter:
  fixed_size: {type: integer, min: 3, max: 3}
  status: {type: text, allowed_values: [Draft, draft]}
  reason: {type: text, nullable: true, default_value: null}
  parent: {type: link, format: note_link, targets: [valid], nullable: true}
---
