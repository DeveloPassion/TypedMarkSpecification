---
specification_version: 0.5.0
description: A log that keeps the time of its last write.
storage: {folder_pattern: Logs}
frontmatter:
  title: {type: text, nullable: true}
  updated_at: {type: datetime, nullable: true, generated: now_on_write}
  mood: {type: text, nullable: true}
---
