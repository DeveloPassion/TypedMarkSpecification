---
specification_version: 0.2.0
description: A year and month in an integer field.
storage: {folder_pattern: ""}
frontmatter:
  day: {type: date}
  month: {type: integer, from_date: {field: day, part: YYYY-MM}}
---
