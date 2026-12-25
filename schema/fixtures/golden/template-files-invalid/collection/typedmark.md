---
specification_version: 0.1.0
name: template-files-invalid
description: Explicit templates must exist and use declared fields.
version: 1.0.0
extensions:
  typedmark:reuse: 0.1.0
  typedmark:systems: 0.1.0
scaffold:
  notes:
    - {path: Valid.md, note_type: valid}
    - {path: Start.md, note_type: valid, from_template: missing-starter.md}
---
