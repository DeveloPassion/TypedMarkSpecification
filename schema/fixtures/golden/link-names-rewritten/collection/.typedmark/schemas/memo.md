---
specification_version: 0.5.0
description: A memo.
storage: {folder_pattern: Memos, note_name_pattern: "{title}"}
frontmatter:
  title: {type: text}
  hub: {type: link, format: note_link, targets: [hub], validate_exists: true}
  any_note: {type: link, format: note_link, validate_exists: true}
---
