---
specification_version: 0.1.0
description: A note with constrained lists.
frontmatter:
  sizes: {type: list, nullable: true, items: {type: text}, allowed_values: [small, large]}
  states: {type: list, nullable: true, items: {type: text}, allowed_values_from: states}
storage: {folder_pattern: Samples}
---
