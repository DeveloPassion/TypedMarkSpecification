---
specification_version: 0.2.0
description: The other side of the wrong pair.
storage: {folder_pattern: ""}
relationships:
  belongs_to: {allowed_note_types: {owner: {}}}
  related_to: {allowed_note_types: {}}
frontmatter:
  owners: {type: list, relationship_kind: belongs_to, inverse: things, items: {type: link, format: note_link, targets: [owner]}, nullable: true}
---
