---
specification_version: 0.3.0
description: Inherits its storage and conditions a Core field.
extends: stored
conditions:
  - when: {archived: {equals: true}}
    then: {require: [description]}
---
