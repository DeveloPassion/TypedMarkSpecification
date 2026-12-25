---
specification_version: 0.1.0
description: A note with an address and visits.
frontmatter:
  address:
    type: object
    nullable: true
    fields:
      street: {type: text}
      number: {type: integer}
      country: {type: text, default_value: Belgium}
      place:
        type: object
        nullable: true
        fields:
          city: {type: text}
  visits:
    type: list
    nullable: true
    items:
      type: object
      fields:
        day: {type: date}
storage: {folder_pattern: Samples}
---
