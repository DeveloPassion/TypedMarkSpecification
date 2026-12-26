---
specification_version: 0.2.0
description: One nullable field for each checked constraint.
storage: {folder_pattern: ""}
frontmatter:
  slug: {type: text, format: slug, nullable: true}
  code: {type: text, regex: "[A-Z]{2}", nullable: true}
  summary: {type: text, not_blank: true, nullable: true}
  empty_shape: {type: object, fields: {}, not_empty: true, nullable: true}
  defaulted_shape: {type: object, fields: {unit: {type: text, default_value: kg}}, not_empty: true, nullable: true}
  score: {type: integer, min: 1, max: 5, nullable: true}
  starts_on: {type: date, min: 2026-01-01, nullable: true}
  ends_at: {type: datetime, max: 2026-06-30T12:00Z, nullable: true}
---
