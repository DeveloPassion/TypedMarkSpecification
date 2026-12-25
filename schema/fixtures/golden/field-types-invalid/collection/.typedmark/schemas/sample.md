---
specification_version: 0.1.0
description: One nullable field for each checked type.
storage: {folder_pattern: ""}
frontmatter:
  text_value: {type: text, nullable: true}
  integer_value: {type: integer, nullable: true}
  number_value: {type: number, nullable: true}
  time_value: {type: time, format: "hh:mm", nullable: true}
  link_value: {type: link, format: uri, nullable: true}
  list_value: {type: list, items: {type: text}, nullable: true}
  tags_value: {type: tags, nullable: true}
  object_value: {type: object, fields: {city: {type: text, nullable: true}}, nullable: true}
---
