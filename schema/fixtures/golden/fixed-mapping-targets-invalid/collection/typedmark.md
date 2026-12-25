---
specification_version: 0.1.0
name: fixed-mapping-targets-invalid
description: Fixed mappings need concrete note types.
extensions:
  typedmark:reuse: 0.1.0
note_type_mappings:
  - {kind: fixed, note_type: note, when: {path: {under: Notes/}}}
  - {kind: fixed, note_type: base, when: {path: {under: Base/}}}
  - {kind: fixed, note_type: missing, when: {path: {under: Missing/}}}
---
