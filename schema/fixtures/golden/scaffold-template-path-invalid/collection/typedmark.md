---
specification_version: 0.1.0
name: scaffold-template-path-invalid
description: A scaffold note whose template path repeats the metadata directory.
metadata_directory: .meta
version: 1.0.0
scaffold:
  notes:
    - {path: Guides/Start.md, note_type: guide, from_template: .meta/start.md, values: {title: Start}}
extensions:
  typedmark:systems: 0.1.0
---
