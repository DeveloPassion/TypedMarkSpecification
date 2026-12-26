---
specification_version: 0.2.0
description: A page that shows values from other places.
storage: {folder_pattern: Pages}
relationships:
  belongs_to: {allowed_note_types: {}}
  related_to: {allowed_note_types: {record: {}}}
frontmatter:
  address:
    type: object
    nullable: true
    fields:
      city: {type: text}
  labels: {type: any, nullable: true}
  matrix:
    type: list
    nullable: true
    items: {type: list, items: {type: integer}}
---
