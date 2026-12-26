---
specification_version: 0.2.0
description: A person with a derived code.
storage: {folder_pattern: ""}
frontmatter:
  name: {type: text, nullable: true}
  code: {type: text, computed: '${uppercase(name)}', regex: "[A-Z]+", nullable: true}
---
