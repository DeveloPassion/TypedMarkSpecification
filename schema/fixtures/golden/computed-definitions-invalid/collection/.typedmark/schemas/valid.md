---
specification_version: 0.1.0
description: Escapes, transforms and date parts that are valid.
storage: {folder_pattern: ""}
frontmatter:
  first: {type: text}
  day: {type: date}
  label: {type: text, computed: 'C:\\\${first} ${uppercase(first)}'}
  month: {type: text, from_date: {field: day, part: YYYY-MM}}
  year: {type: integer, from_date: {field: day, part: YYYY}}
---
