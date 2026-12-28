---
specification_version: 0.4.0
description: A review with the week of its date, in a folder that needs no date.
frontmatter:
  day: {type: date}
  week: {type: text, from_date: {field: day, part: WW}}
storage: {folder_pattern: "Reviews"}
---
