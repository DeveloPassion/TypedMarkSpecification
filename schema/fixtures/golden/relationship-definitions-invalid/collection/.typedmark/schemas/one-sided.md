---
specification_version: 0.1.0
description: Names an inverse field that the target does not declare.
storage: {folder_pattern: ""}
relationships:
  belongs_to: {allowed_note_types: {}}
  related_to: {allowed_note_types: {topic: {}}}
frontmatter:
  topics: {type: list, relationship_kind: related_to, inverse: members, items: {type: link, format: note_link, targets: [topic]}, nullable: true}
---
