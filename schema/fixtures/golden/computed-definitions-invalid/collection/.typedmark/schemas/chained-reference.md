---
specification_version: 0.1.0
description: A reference to another computed field.
storage: {folder_pattern: ""}
frontmatter:
  first: {type: text}
  initial: {type: text, computed: '${uppercase(first)}'}
  label: {type: text, computed: '${initial}'}
---
