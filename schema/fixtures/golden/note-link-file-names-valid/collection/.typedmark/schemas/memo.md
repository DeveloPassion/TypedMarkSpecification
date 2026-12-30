---
specification_version: 0.5.0
description: A note with exactly one link to a hub in its body.
storage: {folder_pattern: Memos}
frontmatter:
  hub: {type: link, format: note_link, targets: [hub, aside], validate_exists: true, nullable: true}
relationships:
  belongs_to: {allowed_note_types: {}}
  related_to:
    allowed_note_types:
      hub: {min: 1, max: 1}
---
