---
specification_version: 0.2.0
description: Pairs belongs_to with belongs_to.
storage: {folder_pattern: ""}
relationships:
  belongs_to: {allowed_note_types: {owned: {}}}
  related_to: {allowed_note_types: {}}
frontmatter:
  things: {type: list, relationship_kind: belongs_to, inverse: owners, items: {type: link, format: note_link, targets: [owned]}, nullable: true}
---
