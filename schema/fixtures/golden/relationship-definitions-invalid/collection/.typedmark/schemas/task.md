---
specification_version: 0.2.0
description: Pairs related_to with depends_on in one type.
extends: work
storage: {folder_pattern: ""}
relationships:
  belongs_to: {allowed_note_types: {}}
  related_to: {allowed_note_types: {task: {min: 0, max: 0}}}
  depends_on: {allowed_note_types: {task: {}}}
frontmatter:
  blocked_by: {type: list, relationship_kind: depends_on, inverse: blocks, items: {type: link, format: note_link, targets: [task]}, nullable: true}
  blocks: {type: list, relationship_kind: related_to, inverse: blocked_by, items: {type: link, format: note_link, targets: [task]}, nullable: true}
---
