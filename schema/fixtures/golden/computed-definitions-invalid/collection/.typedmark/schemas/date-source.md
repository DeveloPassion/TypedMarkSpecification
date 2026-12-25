---
specification_version: 0.1.0
description: A date part of a text field.
storage: {folder_pattern: ""}
frontmatter:
  day: {type: text}
  year: {type: integer, from_date: {field: day, part: YYYY}}
---
