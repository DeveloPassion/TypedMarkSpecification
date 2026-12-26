---
specification_version: 0.2.0
description: Every placeholder form in a permitted position.
storage: {folder_pattern: "{parent:folder}/{day:YYYY}", note_name_pattern: "{parent:name} {seen_at:YYYY-MM-DD} {title}"}
frontmatter:
  parent: {type: link, format: note_link}
  day: {type: date}
  seen_at: {type: datetime}
---
