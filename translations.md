---
title: Translations
parent: TypedMark
nav_order: 22
audience: tool-authors
---

# Translations

Audience: collection authors, translators, and tool authors who show labels and descriptions in more than one language.

Authoritative for:

- the `typedmark:translations` extension and the artifacts under `<metadata_directory>/translations/`
- the texts that a translation can replace on the screen, and how a tool finds the text of a language
- what a translation does in a composition and in a release

See also:

- [Extensions](extensions.md#standard-contracts): declaration and dependencies
- [Note Type Schemas](note-type-schemas.md) and [Field Definition Reference](field-definition-reference.md): the labels, descriptions, and guidance of types and fields
- [Datasets and Views](datasets-and-views.md): the labels of datasets, views, and columns
- [Systems, Composition, and Evolution](systems-composition-evolution.md): merging of sources

A label or a description has one language: that of its author. This contract
lets a collection hold the same texts in other languages, in files of their own.
The schemas and the views do not change, so a user can translate a system and
still take its next release without a conflict. A translation pairs a text with its
translation instead of naming a place in a schema. When the author rewrites the text,
the old translation no longer matches, and the reader sees the new text instead of
a translation that is wrong.

## Translation Artifacts

One artifact holds texts of one language. A collection can have several for
the same language, for example one from each system that it combines. This is
`.typedmark/translations/garden-fr.md`:

<!-- typedmark-example: artifact=translation -->
```yaml
specification_version: 0.4.0
translation: garden-fr
locale: fr
description: French texts of the garden collection.
texts:
  - text: Task
    translation: Tâche
  - text: Something to do in the garden.
    translation: Une chose à faire au jardin.
  - text: To do
    translation: À faire
```

Rules:

- `TRN-1` `<metadata_directory>/translations/` MAY be omitted when the collection has no translations.
- `TRN-2` Every Markdown file directly under `<metadata_directory>/translations/` MUST define exactly one translation artifact, and its basename without `.md` MUST equal its `translation`.
- `TRN-3` A translation artifact MUST contain `specification_version`, `translation`, `locale`, and `texts`, and MAY contain `description`.
- `TRN-4` `translation` MUST be an identifier of the same form as `view`, and a present `description` MUST be a non-empty string.
- `TRN-5` `locale` MUST be a language tag that matches `^[A-Za-z]{2,8}(?:-[A-Za-z0-9]{1,8})*$` as a complete string.
- `TRN-6` `texts` MUST be a non-empty list, and each entry MUST contain exactly `text` and `translation`, each a string with at least one character that is not white space.
- `TRN-7` Two entries of one artifact MUST NOT have equal texts under `TRN-11`.
- `TRN-8` A collection with a translation artifact MUST declare `typedmark:translations`.
- `TRN-9` A file under `TRN-2` whose frontmatter violates `FND-45`, and a violation of `TRN-2` to `TRN-7`, MUST be an `invalid_translation` failure at the path of the artifact.
- `TRN-20` An entry that violates `TRN-6` MUST NOT also be compared under `TRN-7`, and an unknown key in an entry is a violation of `TRN-6` only.

## Translatable Texts

A translation replaces only what a tool shows about the structure: names,
descriptions, and guidance. When an artifact has no `label`, the tool shows an
identifier in its place, and a translation can replace that too. For example,
a field `due_on` without a label can appear as "Échéance", from an entry with
the text `due_on`, also in a tool that would show the field as "Due on".

What an author writes in notes keeps its language. That includes stored values, such
as the value that a board shows for a column without a label, and headings, and the text of templates: they are content, and other tools and other
people read them. A system whose notes must be in French needs French templates and
headings, so it is a system of its own.

Rules:

- `TRN-10` The translatable texts are each `label`, `description`, `when_to_use`, and `when_not_to_use`, and each effective `unmapped_label` and `empty_label`, that this specification defines as text for people in `typedmark.md`, note-type schemas, property sets, datasets, saved views, and automation rules.
- `TRN-21` When the `label` of a collection, a note type, a field, a property set, a dataset, a saved view, a presented column, or a date of a calendar or a timeline is omitted, the exact identifier or column alias is the translatable text, before a tool changes its form for display.
- `TRN-22` A stored value, a value under `scaffold`, and vendor metadata MUST NOT be translatable texts.
- `TRN-11` An entry matches a translatable text when both are the same sequence of Unicode code points after white space at the start and at the end of each is removed; in this contract, white space is every character with the Unicode property `White_Space`.
- `TRN-12` An entry that matches no translatable text MUST NOT be a validation failure.
- `TRN-13` A translation MUST affect display only: it MUST NOT change a stored value, an identifier, a path, a heading, a template, a query result, a validation result, or an effective-schema export.

## Finding a Text

The person or the application that asks for a display chooses its language. A tool
goes from the exact language to the more general one, and shows the author's text when
there is no translation.

For example, a reader asks for `fr-BE`. The collection has an artifact with
`locale: fr-BE` that translates only "Lunch", and one with `locale: fr` that
translates "Lunch" and "Task". The reader sees the first translation of "Lunch", the
second translation of "Task", and every other text as its author wrote it.

Two artifacts for the same language can translate the same text. Then the identifier
decides, so a user who wants another word than the one of a system does not edit
the file of that system. A small artifact `0-fr` with `locale: fr` and that one
entry comes before `garden-fr`.

Rules:

- `TRN-14` For a requested language, a tool MUST try the requested tag first and then each shorter tag that the lookup of RFC 4647 section 3.4 gives, and it MUST compare tags without regard to case.
- `TRN-15` For each tag, a tool MUST use the matching entry of the first artifact with that `locale`, in ascending Unicode code point order of `translation`, and MUST go to the next tag only when no artifact with that `locale` has a matching entry.
- `TRN-16` When no tag gives an entry, or when no language is requested, a tool MUST show the text of the author.
- `TRN-17` A tool MUST NOT use an artifact with a failure under `TRN-9`, whatever severity is configured for it, an artifact of a compatibility line that the tool does not implement, or any translation artifact of a collection that does not declare the extension.

## Composition and Releases

Each system brings its own translation artifacts, so an identifier that starts with
the name of the system keeps two systems apart. For example, `garden-fr` and
`meetings-fr` stand side by side after a composition, and a reader in French gets
both. Because a text and not a place is translated, the entry of a schema that
another source replaced matches nothing, unless the texts are the same.

A new language changes no note, so a release needs no migration operation for it.

Rules:

- `TRN-18` Translation artifacts merge by `translation`, and the rules of a composition for saved views in `SCE-51`, `SCE-57`, `SCE-70`, `SCE-164`, `SCE-165`, `SCE-173`, and `CM-133` MUST apply to them.
- `TRN-19` A system release MAY add, change, or remove a translation artifact without an operation in `history.md`, and a history replay MUST NOT report a difference because of one or because of the declaration of `typedmark:translations`.
