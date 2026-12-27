---
specification_version: 0.4.0
description: A book in the folder of its series.
storage: {folder_pattern: "Books/{series:safe}", note_name_prefix: {pattern: "{code:safe} "}, note_name_pattern: "{title:safe}", note_name_suffix: {pattern: " (Book)"}, note_folder: optional}
frontmatter:
  series: {type: text}
  code: {type: text}
---
