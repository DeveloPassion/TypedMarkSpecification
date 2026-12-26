---
specification_version: 0.2.0
description: A condition names an undeclared field.
extends: stored
frontmatter:
  status: {type: text}
conditions:
  - when: {status: {equals: closed}}
    then: {require: [reason]}
---
