---
title: Systems, Composition, and Evolution
parent: TypedMark
nav_order: 10
audience: advanced
---

# Systems, Composition, and Evolution

Audience: system publishers and tool authors. Collection authors can skip this page until they want to share or compose systems.

Authoritative for:

- the system fields of `typedmark.md`: release version, scaffold, and publishing metadata
- system composition and canonical serialization
- `<metadata_directory>/history.md`, system versioning, and the migration and update flow

See also:

- [Collection Model](collection-model.md): the identity and structural fields, and composition provenance
- [Migration Effects](migration-effects.md): what each change operation does to governed references and collection content
- [Marketplace Catalog](marketplace-catalog.md): the companion distribution contract

## Systems

A system is a reusable, versioned, publishable collection model. It is the unit people share and instantiate: a personal-knowledge system, a dev-team AI-context system, a marketing-agency system, a PARA system, and so on. Where the core specification defines *how* to define note types, a system defines *which* note types exist and how a collection of that kind is configured and scaffolded.

A system is therefore the domain layer of TypedMark. It carries domain note types, house conventions, templates, and starter content on top of the domain-agnostic core.

There is no separate system manifest. Every collection already declares its identity (`name`, an optional `label`, and `description`) and structural fields in `typedmark.md`; a collection *is* a system when it additionally declares the system fields defined on this page, which describe how it is versioned, published, and scaffolded. A private working collection omits them; a publishable system declares them. Publishing a system is therefore nothing more than populating those fields and sharing the folder that contains `typedmark.md` and the metadata directory.

Rules:

- `SCE-1` The core specification defines the file layout, schema shapes, field semantics, validation model, composition semantics, and conformance rules.
- `SCE-2` A system applies that model to a concrete domain by shipping note-type schemas, property sets, automation rules, datasets, saved views, templates, scaffold content, and validation defaults.
- `SCE-3` A system MAY establish house conventions such as preferred note types, folder conventions, and validation strictness through the artifacts it ships.
- `SCE-4` A system MUST NOT relax a core `MUST` requirement.
- `SCE-5` System-specific conformance is evaluated in addition to, not instead of, the core conformance rules in [Conformance and Roadmap](conformance-and-roadmap.md).
- `SCE-6` A system MAY be composed from other systems, as defined under System Composition below.

## System Fields

The system fields are the part of `typedmark.md` that makes a collection a publishable, versioned system. They live alongside the structural and identity fields defined in [Collection Model](collection-model.md). Every collection already declares `name`, `description`, and an optional `label`; a system additionally declares `version` and `scaffold`, with optional discovery metadata.

Example `typedmark.md` for a publishable system, showing the system fields together with the identity and structural fields they accompany:

<!-- typedmark-example: artifact=typedmark -->
```yaml
specification_version: 0.5.0
name: "@example/knowledge-system"
label: Example Knowledge System
description: Reusable knowledge note system.
version: 0.2.0
keywords:
  - notes
  - reference

metadata_directory: .typedmark
exclude_paths:
  - .git/**
validation_defaults:
  path: error
default_property_sets:
  - base

audiences:
  - individual
  - team
publisher:
  name: Example Publisher
license: MIT
scaffold:
  folders:
    - Domains
    - Topics
    - Sources
  notes:
    - path: "Home.md"
      note_type: home
      from_template: "home.md"
      values:
        note_type: home
    - path: "Glossary.md"
      note_type: glossary
      from_template: "glossary.md"
      values:
        note_type: glossary
```

System fields:

- `version`
- `scaffold`
- `audiences`, `publisher`, and `license`, which are optional discovery metadata

The `name`, `label`, `description`, and `keywords` fields are defined in [Collection Model](collection-model.md). A marketplace reuses `name` as the system's identity, `label` as its display name, `description` as its summary, and `keywords` for search.

Rules:

- `SCE-7` A collection is a system definition when its `typedmark.md` declares `version` and `scaffold`. Conformance requirements for a valid system definition are defined in [Conformance and Roadmap](conformance-and-roadmap.md).
- `SCE-8` `version` is the single marker that a collection is a publishable, versioned system; a collection without `version` is a working collection, not a system.
- `SCE-9` `name`, the collection identity defined in [Collection Model](collection-model.md), is also the distribution identity a marketplace and `composition.sources` resolve against. A collection has exactly one identity.
- `SCE-10` `version` identifies a publishable system release, MUST be a Semantic Versioning 2.0.0 string, and MUST follow the system versioning semantics defined under System Versioning below.
- `SCE-11` A collection that declares `version` MUST also declare `scaffold`.
- `SCE-12` `scaffold` MUST be a mapping.
- `SCE-13` `scaffold.folders` lists folders an importer SHOULD create when instantiating a collection from the system.
- `SCE-14` `scaffold.notes` lists note files an importer SHOULD create when instantiating a collection from the system.
- `SCE-15` Each scaffold note entry MUST define `path` and `note_type`.
- `SCE-157` Omitted `from_template` MUST select the note type's effective explicit or derived starter template.
- `SCE-16` `scaffold.notes[].from_template` follows the same resolution rule as a schema's `template.file` defined in [Note Type Schemas](note-type-schemas.md): it is a relative path resolved against `<metadata_directory>/templates/`, MUST NOT restate the metadata directory or the `templates/` folder, and MUST end in `.md`.
- `SCE-17` `scaffold.notes[].note_type` MUST resolve to exactly one concrete note type.
- `SCE-18` `scaffold.notes[].values` MAY provide initial frontmatter values that are merged into the instantiated template.
- `SCE-19` Values supplied in `scaffold.notes[].values` override template placeholder values for that instantiated note only.
- `SCE-20` `scaffold.notes[].path` and `scaffold.folders` entries MUST be collection-relative, MUST use forward slashes, and MUST NOT escape the collection root with absolute paths or `..` segments.
- `SCE-21` The system fields govern packaging, publishing, composition, and import only; they MUST NOT restate or override structural rules defined by the structural fields, note-type schemas, or property sets.
- `SCE-121` `scaffold` MAY be empty and defines no starter folders or notes when empty.
- `SCE-122` The only keys defined inside `scaffold` are `folders` and `notes`.
- `SCE-123` `scaffold.folders` MAY be omitted.
- `SCE-124` If present, `scaffold.folders` MUST be a list of collection-relative directory paths.
- `SCE-125` `scaffold.notes` MAY be omitted.
- `SCE-126` If present, `scaffold.notes` MUST be a list of scaffold note entries.
- `SCE-127` Every `scaffold.notes[].path` MUST end in `.md`.
- `SCE-128` If present, `scaffold.notes[].values` MUST be a mapping from managed-note frontmatter field name to starter value.
- `SCE-159` YAML an importer rewrites or materializes, namely a system's `typedmark.md` frontmatter and the frontmatter of templates selected for scaffold notes, MUST be plain data: no anchors, aliases, or explicit tags, and only string mapping keys.
- `SCE-160` An importer MUST reject a system whose starter values violate `SCE-159` rather than alter them.
- `SCE-129` `audiences` MAY be omitted.
- `SCE-130` If present, `audiences` MUST be a list of unique non-empty strings.
- `SCE-131` `publisher` MAY be omitted.
- `SCE-132` If present, `publisher` MUST be a mapping that physically contains `name`.
- `SCE-133` `publisher.name` MUST be a non-empty string.
- `SCE-134` This specification version defines no other keys inside `publisher`.
- `SCE-135` `license` MAY be omitted.
- `SCE-136` If present, `license` MUST be a non-empty string.
- `SCE-137` `audiences`, `publisher`, and `license` are discovery metadata and do not make a collection a system when `version` is absent.

### Publishing and Catalog

Rules:

- `SCE-22` The canonical published form of a system is the folder that contains `typedmark.md` and the metadata directory selected by `typedmark.md`, including its governed internal layout.
- `SCE-23` A system MAY be shared as a directory tree, a Git repository, or an archive file, provided relative paths are preserved.
- `SCE-24` A marketplace entry SHOULD be keyed by `name` and `version`.
- `SCE-25` `name`, `label`, `description`, `keywords`, `audiences`, `publisher`, and `license` are the primary discovery fields for catalogs and application marketplaces.
- `SCE-26` Applications MAY present curated systems for different audiences such as individuals, teams, and organizations.
- `SCE-27` Marketplace or catalog implementations SHOULD be able to index a system from its `typedmark.md` alone.

### Marketplace Catalog

The authoritative contract is now in [Marketplace Catalog](marketplace-catalog.md).

### Importing and Instantiating a System

Instantiating a system creates a working collection from it. The collection records which systems it came from in `typedmark.md` `composition`, defined in [Collection Model](collection-model.md).

Rules:

- `SCE-42` An importer MUST validate `typedmark.md` and every governed artifact under `metadata_directory` before creating a collection from the system.
- `SCE-43` An importer MUST preserve the metadata directory's artifacts except for explicitly requested transformations.
- `SCE-151` Instantiation of a working collection MUST author a new collection name and omit the source's publishing `version` and `scaffold`.
- `SCE-152` Instantiation MUST preserve applicable licensing and attribution material.
- `SCE-44` An importer SHOULD support a full scaffolded import mode that creates the declared folders and notes.
- `SCE-45` An importer MAY additionally support a metadata-only import mode that installs `typedmark.md` and the configured metadata directory without materializing scaffold notes.
- `SCE-46` When instantiating a note from a template, the importer MUST emit frontmatter that conforms to [Managed Notes and Properties](managed-notes-and-properties.md).
- `SCE-47` An importer that instantiates a collection from one or more systems MUST record those systems and their resolved versions in `typedmark.md` `composition`, so the result can be reproduced and later updated.
- `SCE-48` A full scaffolded import yields a usable collection, even if many instantiated notes still contain placeholder or `null` values.
- `SCE-49` A metadata-only import yields an installed structural model and does not by itself require the target collection root to contain any instantiated notes.

## System Composition

A collection or a system can be built by composing other systems. Composition is how a marketplace and a CLI let a user stack several systems together — for example combining a PARA system, a personal-knowledge system, and a dev-team AI-context system into one working collection, or publishing that combination as a new system.

Composition is a build-time operation. A composing tool loads the source systems at their declared versions, merges them deterministically, and materializes one self-contained collection in which every schema, property set, automation rule, dataset, saved view, and template is physically present in the metadata directory. The composed collection then conforms exactly like any hand-authored collection, and remains understandable from `typedmark.md` and the metadata directory alone.

Two sources usually both have a `LICENSE` file at their root. The result keeps them apart, one folder for each source. A collection from `para-system` and `@acme/meetings` holds `.typedmark/licenses/para-system/LICENSE` and `.typedmark/licenses/@acme/meetings/LICENSE`.

The ordered list of source systems and their resolved versions is the collection's composition lineage, recorded in `typedmark.md` `composition`, defined in [Collection Model](collection-model.md). The lineage is both provenance and the reproducible recipe: recomposing the same sources at the same versions, under the metadata directory of the collection, gives the same result. When the sources have different names for that directory, only the existing collection can be recomposed (`SCE-198`), because a new one needs sources with one name (`SCE-58`).

Rules:

- `SCE-50` Composition resolves each source identity and version to exactly one system whose `name` and `version` match.
- `SCE-51` A composing tool MUST materialize the merged note-type schemas, property sets, automation rules, datasets, saved views, and templates into the target metadata directory so the composed collection is self-contained.
- `SCE-52` A composing tool MUST record each source `name` and resolved `version` in `typedmark.md` `composition.sources`, in composition order.
- `SCE-53` A composing tool MUST NOT require network access, the source systems, or the composition tool itself to evaluate the conformance of an already-composed collection.
- `SCE-54` Composition MUST be deterministic, as defined under Composition Merge Semantics below.
- `SCE-191` A composing tool MUST keep the licensing and attribution files of each source in `<metadata_directory>/licenses/<source name>/`, with their path and content unchanged: each entry at the source root whose name, without regard to case, is `LICENSE`, `LICENSES`, `LICENCE`, `LICENCES`, `NOTICE`, `NOTICES`, `COPYING`, `COPYRIGHT`, `AUTHORS`, or `ATTRIBUTION`, or starts with one of these followed by `.`, `_`, or `-`. A collection that was instantiated from one system MAY keep the files of that system at its own root when another system is added.
- `SCE-192` That folder MUST also contain `source.md` in the canonical serialization, whose frontmatter holds the `name`, `version`, `publisher`, and `license` that the source declares, and whose body is the body of the source's `typedmark.md`.
- `SCE-193` A file below `<metadata_directory>/licenses/` in a source MUST go to the same path below `<metadata_directory>/licenses/<source name>/licenses/`, so the licenses of its own sources remain.
- `SCE-194` Files below `<metadata_directory>/licenses/` are not governed artifacts, and a validator MUST NOT report one as an invalid artifact.

### Composition Merge Semantics

The inputs to composition are the ordered source systems from `composition.sources` plus the local artifacts authored directly in the target collection. The merge is a deterministic ordered fold.

The name of the metadata directory is a choice of the collection. A person can give it a
visible name, so that a sync tool copies it. When the next release of a system brings
`.typedmark/schemas/task.md`, a collection with `metadata_directory: _types` compares it with
`_types/schemas/task.md`, and writes it there. Only the place of files is translated. A
value in an artifact that spells the directory of the system, such as an `assets_directory`
below it, stays as it is written.

A template belongs with the schema it was written for. When `team` replaces the `task` schema of `personal` and ships no `templates/task.md`, the template of `personal` is left out, and new tasks start from the state that the schema of `team` gives.

Rules:

- `SCE-55` Sources are merged in `composition.sources` order; the local collection's own artifacts are applied last.
- `SCE-56` Note-type schemas merge by `note_type`; property sets merge by `property_set`; automation rules merge by `automation`; datasets merge by `dataset`; saved views merge by `view`; templates merge by template path; `scaffold.folders` merge by set union; `scaffold.notes` merge by `path`.
- `SCE-188` When the winning schema of a note type differs under canonical comparison (`SCE-71`), apart from `specification_version`, from the schema that a source contributes for that type, the template that this source supplies at the conventional path of the type MUST NOT take part in the merge; a schema of the local collection does not count as the winning one here.
- `SCE-189` A composing tool MUST report each template that `SCE-188` leaves out.
- `SCE-190` Composition MUST fail for explicit resolution when a schema or a starter note's `from_template` in the result names a template that `SCE-188` leaves out and no other input supplies a template at that path.
- `SCE-195` Composition MUST fail for explicit resolution when a source supplies the template of a note type, or the one that a starter note names in `from_template`, but contributed neither the schema or the starter note that selects it nor one that is identical in the sense of `SCE-188`, unless the local collection contributes that schema or that starter note.
- `SCE-57` When two inputs contribute the same keyed artifact, the later input in the merge order replaces the earlier one completely, and the local collection's artifact overrides every source.
- `SCE-164` Replacement under `SCE-57` removes a vendor-metadata key that only a replaced artifact declares.
- `SCE-173` A composing tool MUST report each vendor-metadata key that a replacement removes.
- `SCE-165` When any two sources that contribute the same keyed artifact declare different values at one vendor-metadata key, `EXT-28` in [Extensions and Capabilities](extensions.md) applies, unless the local collection's artifact replaces them.
- `SCE-58` When sources are composed into a new collection or system, the `metadata_directory` of all sources and of the target MUST be identical; a mismatch is a composition error.
- `SCE-198` An update of a system, the addition of a system, and a recomposition under `SCE-73` MUST keep the `metadata_directory` of the existing collection, and MUST compare and write each artifact that a source contributes to the merge below that directory, at the path that the artifact has below the metadata directory of the source; `SCE-191` to `SCE-193` place the license files.
- `SCE-59` `typedmark.md` `default_property_sets` merge by concatenation in merge order with duplicate identifiers removed, keeping the first occurrence.
- `SCE-60` A source's `default_property_sets` are scoped to that source: they apply only to the note types whose winning schema was contributed by that source, so one source's defaults MUST NOT silently change the effective schemas of another source's note types.
- `SCE-61` A composing tool MUST materialize that scoping using the existing composition constructs: for each concrete note type in the composed result, every merged default property set that is named neither in the defaults of the source that contributed the winning schema for that note type nor in the target collection's own `default_property_sets` MUST be added to that note type's `exclude_property_sets`, preserving any exclusions the schema already declares.
- `SCE-174` Exclusions added under `SCE-61` MUST follow the declared ones, in the order of the merged `default_property_sets`.
- `SCE-62` The target collection's own `default_property_sets` apply to every concrete note type in the composed result, including note types contributed by sources, unless a note type excludes them explicitly.
- `SCE-63` A composing tool MUST report each scoping exclusion it materializes, identifying the note type, the excluded property set, and the sources involved.
- `SCE-64` Relationship target note types referenced by a source's property sets and note-type schemas are resolved against the composed result, not against the source in isolation.
- `SCE-65` `typedmark.md` `note_type_mappings` merge by concatenation in merge order, with identical rules removed and the first occurrence retained; because mapping rules are evaluated in order, earlier sources' rules are evaluated before later sources' rules unless the target overrides them.
- `SCE-143` `typedmark.md` `mandatory_tags` merge by concatenation in source merge order followed by the target collection's entries, with duplicates removed under `CM-232` in [Collection Model](collection-model.md) and the first occurrence retained.
- `SCE-144` A source system's collection-level mandatory tags apply to every managed note in the composed collection, regardless of which source contributed that note's winning schema.
- `SCE-145` A source system's winning automation rules evaluate against every matching managed note in the composed collection, regardless of which source contributed that note's winning schema.
- `SCE-146` After keyed automation replacement, the composed automation set MUST be reordered by the effective priority and identifier order defined in [Collection Model](collection-model.md).
- `SCE-66` `typedmark.md` `validation_defaults`, `automation_defaults`, and `vocabularies` merge by key, with later inputs overriding earlier inputs per key, and the target overriding all.
- `SCE-161` `typedmark.md` `exclude_paths` merge by concatenation in source merge order, with duplicates under `FND-38` removed and the first occurrence retained; a target that declares `exclude_paths` replaces the merged list.
- `SCE-162` When one source declares `exclude_paths` or `note_type_mappings` and another omits it, the default of the omitted key (`CM-200`, `CM-67`) takes part in the merge as if that source had written it.
- `SCE-175` A default that a source omits takes part in the merge only for the keys named in `SCE-162`.
- `SCE-163` For any other `typedmark.md` key that has no merge rule, such as `timezone`, `assets_directory`, or `archive_markers`, a value that the target declares wins, and otherwise the result takes the value on which all sources that declare the key agree.
- `SCE-176` When sources declare different values for such a key and the target declares none, composition MUST report a conflict for explicit resolution instead of choosing a value.
- `SCE-177` A composing tool MUST report each value taken under `SCE-163` that only some of the sources declare.
- `SCE-67` The composing collection's own `specification_version`, `name`, `label`, `description`, `keywords`, `composition`, and system fields are authored on the result; they are never inherited from a source.
- `SCE-68` A composing tool MUST report every collision it resolves, identifying the artifact, the contributing sources, and the winner.
- `SCE-153` Composition MUST combine required extension maps without replacing an exact version by a different version.
- `SCE-154` Conflicting required extension versions MUST make composition fail for explicit resolution.
- `SCE-149` Dataset references from composed saved views and content expansions MUST resolve against the composed dataset inventory after keyed replacement.
- `SCE-150` A keyed dataset replacement that leaves any composed dependent unresolved or incompatible MUST make composition fail.
- `SCE-69` `history.md` from each source MAY be retained for update reasoning, as defined under Migration and Updates; composition itself does not require merging source histories into a single log.

### Reproducibility and Canonical Form

Rules:

- `SCE-70` Two conforming composing tools given identical `composition.sources` at identical versions MUST produce the same composed schemas, property sets, automation rules, datasets, saved views, templates, and license files, except those that `SCE-191` lets a collection keep at its root, under canonical comparison.
- `SCE-71` Canonical comparison uses canonically expanded governed frontmatter, so an omitted default equals the same default written, together with the deterministic merge order defined above for every ordered construct, and the normalized artifact body defined below.
- `SCE-72` A composing tool that claims reproducible or hash-stable output MUST serialize composed artifacts in the canonical serialization defined below.
- `SCE-73` The local-only contribution of a composed collection is, by definition, the difference between its current materialized state and the state obtained by recomposing its `composition.sources`; a tool MUST be able to recover it by recomposition rather than by reading per-artifact origin tags.
- `SCE-196` A difference that consists only of `specification_version` values is neither a local contribution under `SCE-73` nor a change of the collection under `SCE-112`.
- `SCE-197` An update MUST NOT give an artifact of the collection a lower `specification_version` than it declares.

### Canonical Serialization

The canonical serialization of a governed artifact is the byte sequence produced by the rules below. It exists so that composition and migration produce reproducible, hash-stable output. A hand-authored governed artifact need not be in canonical form to be valid; canonical serialization is the form a tool produces when it materializes composed artifacts or claims reproducible output.

A canonically serialized governed artifact file consists of one line containing `---`, the canonical YAML serialization of its frontmatter, one line containing `---`, and then the normalized artifact body. The body remains non-normative for structural reasoning, but it participates in byte-level canonical comparison so artifacts that declare the same frontmatter values in the same significant order and have the same normalized body have byte-identical serializations. When composition replaces a keyed artifact, the winning input's body is carried into this normalization.

Encoding and layout:

- `SCE-74` The output MUST be UTF-8 without a byte-order mark.
- `SCE-75` Line endings MUST be a single LINE FEED (U+000A); carriage returns MUST NOT appear.
- `SCE-76` The output MUST end with exactly one LINE FEED, and no line may end with SPACE or CHARACTER TABULATION.
- `SCE-138` Canonical body normalization MUST replace each CARRIAGE RETURN + LINE FEED pair and each remaining CARRIAGE RETURN with one LINE FEED.
- `SCE-139` Canonical body normalization MUST remove every trailing LINE FEED from the body before the file-level terminal LINE FEED required by `SCE-76` is written.
- `SCE-140` Canonical body normalization MUST remove trailing SPACE and CHARACTER TABULATION code points from every body line.
- `SCE-172` Canonical serialization MUST write only the keys that an artifact declares; an omitted default stays omitted.
- `SCE-178` An artifact without frontmatter MUST serialize as its normalized body only.
- `SCE-179` A tool MUST refuse a value that canonical serialization cannot represent, such as an unpaired surrogate or a mapping key that is not a string.
- `SCE-77` Mappings and sequences MUST use block style, except as `SCE-168` states; other flow style, anchors, aliases, explicit tags, comments, and directives MUST NOT appear.
- `SCE-168` An empty sequence MUST serialize as `[]` and an empty mapping below the root as `{}`.
- `SCE-180` An empty root mapping MUST serialize as no lines between the delimiters.
- `SCE-78` Indentation MUST be two spaces per nesting level.
- `SCE-181` A sequence inside a mapping MUST be indented two spaces below its key.
- `SCE-182` The first line of a non-empty collection inside a sequence MUST follow `- ` on the same line.
- `SCE-183` Exactly one space MUST separate `:` or `-` from content on the same line.
- `SCE-184` Every scalar MUST be written on one line, whatever its length.
- `SCE-185` The frontmatter MUST NOT contain blank lines.

Key and element order:

- `SCE-79` Order-significant mappings preserve their defined order; every other mapping serializes its keys sorted ascending by Unicode code point as stored, without normalization.
- `SCE-80` The `frontmatter` mapping and every `object.fields` mapping are order-significant and MUST preserve the effective field order defined by the merge rules.
- `SCE-81` Every sequence MUST preserve its defined order.
- `SCE-82` Every other mapping, including a field definition's property keys and the `storage`, `relationships`, `headings`, and `typedmark.md` top-level mappings, MUST serialize its keys in ascending Unicode code-point order.

Scalars:

- `SCE-83` Null MUST serialize as `null`.
- `SCE-84` Booleans MUST serialize as `true` or `false`.
- `SCE-85` Integers MUST serialize in base ten, with no leading zeros, no leading `+`, and a leading `-` only for negative values.
- `SCE-86` Numbers MUST serialize as ECMA-262 `Number::toString` in base ten of their IEEE 754 binary64 value, without the `+` of a positive exponent; negative zero MUST serialize as `0`.
- `SCE-186` Infinities and not-a-number, which only vendor metadata can hold, MUST serialize as `.inf`, `-.inf`, and `.nan`.
- `SCE-87` Strings MUST serialize in plain style when the value is plain-safe, and otherwise in double-quoted style with `\` escapes.
- `SCE-88` A string, as a key or a value, is plain-safe when every one of these conditions holds:
  - it is non-empty and contains no character listed in `SCE-169`;
  - it does not begin with one of the YAML indicator characters ``- ? : , [ ] { } # & * ! | > ' " % @ ` ``;
  - it does not begin or end with a space;
  - it does not contain `: ` or ` #`, and does not end with `:`;
  - it is not `...` and does not begin with `... `;
  - the YAML 1.2 core schema resolves it as a string.
- `SCE-169` The characters that require escaping are U+0000 to U+001F, U+007F to U+009F, U+2028, U+2029, U+FEFF, U+FFFE, and U+FFFF.
- `SCE-187` The characters `\` and `"` MUST NOT prevent plain style on their own.
- `SCE-170` In double-quoted style, `\` and `"` MUST be escaped as `\\` and `\"`, the characters U+0008, U+0009, U+000A, U+000C, and U+000D as `\b`, `\t`, `\n`, `\f`, and `\r`, and every other character that requires escaping as `\u` with four lowercase hexadecimal digits.
- `SCE-171` Double-quoted style MUST NOT escape any other character.
- `SCE-89` Each materialized field value MUST also satisfy the Canonical Field Materialization rules in [Managed Notes and Properties](managed-notes-and-properties.md).

For example, this frontmatter is in canonical form:

<!-- typedmark-example: fragment: Canonical scalars and empty collections. -->
```yaml
colon: "a: b"
comment: "a #b"
empty_list: []
number_like: "1.0"
quote_inside: say "hello"
spelled_true: "True"
tab: "a\tb"
tags:
  - first
  - name: nested
    value: 1
```

## System Versioning

A system's `version` communicates the intent of a release to humans and catalogs. It does not, by itself, tell a tool what a given upgrade will do to a collection.

Change classes:

- `patch`: non-structural changes only, such as edits to `label`, `description`, `icon`, or `guidance`.
- `minor`: additive, backward-compatible structural changes, such as a new note type, a new property set, a new dataset or saved view, or a new optional field.
- `major`: breaking structural changes, such as removing or renaming a note type or field, removing a referenced dataset or saved view, changing a field type, tightening a constraint, or changing storage rules.

Rules:

- `SCE-90` `version` MUST be a Semantic Versioning 2.0.0 string.
- `SCE-91` A system release SHOULD select its `version` change class according to the most impactful change it introduces, using the change classes above.
- `SCE-92` The version number conveys intent only. A tool MUST NOT infer the concrete migration impact of an upgrade from the version number alone.
- `SCE-93` A tool that evaluates an upgrade MUST compute the actual impact from the new system's `typedmark.md`, its governed artifacts, and its `history.md`, as defined under Migration and Updates, and MUST treat the version number as advisory.

## Change History

`<metadata_directory>/history.md` is an append-only, event-sourced log of the structural changes a system has undergone. Replaying its events in order reconstructs how the current schema state came to be. It is the authoritative record of *what changed* between versions, including changes such as field renames that cannot be inferred from a structural comparison alone.

History example:

<!-- typedmark-example: artifact=history -->
```yaml
specification_version: 0.5.0
history:
  - version: 0.1.0
    changes:
      - op: add_note_type
        note_type: topic
      - op: add_field
        note_type: topic
        field: title
      - op: add_field
        note_type: topic
        field: summary
  - version: 0.2.0
    changes:
      - op: rename_field
        note_type: topic
        from: summary
        to: overview
      - op: add_field
        note_type: topic
        field: status
```

Defined change operations:

- `add_note_type` with `note_type`
- `remove_note_type` with `note_type`
- `rename_note_type` with `from` and `to`
- `add_field` with `note_type` or `property_set`, and `field`
- `remove_field` with `note_type` or `property_set`, and `field`
- `rename_field` with `note_type` or `property_set`, `from`, and `to`
- `retype_field` with `note_type` or `property_set`, `field`, `from_type`, and `to_type`
- `change_field` with `note_type` or `property_set`, and `field`, for constraint or metadata changes that are neither a rename nor a retype
- `change_storage` with `note_type`, for changes to the effective `storage` block
- `change_template` with `note_type`, for changes to the effective `template` reference or to the canonical template content
- `change_headings` with `note_type`, for changes to the effective `headings` block
- `change_relationships` with `note_type`, for changes to the effective `relationships` block
- `change_note_type` with `note_type`, for note-type-level changes that no more specific operation covers, such as changes to `kind`, `extends`, `mandatory_tags`, `property_sets`, `exclude_property_sets`, `frontmatter_remove`, or `guidance`
- `change_collection`, for changes to the structural fields of `typedmark.md`, such as `note_type_mappings`, `mandatory_tags`, `default_property_sets`, `exclude_paths`, `validation_defaults`, or `automation_defaults`
- `add_property_set` with `property_set`
- `remove_property_set` with `property_set`
- `rename_property_set` with `from` and `to`
- `add_automation` with `automation`
- `remove_automation` with `automation`
- `change_automation` with `automation`
- `add_view` with `view`
- `remove_view` with `view`
- `change_view` with `view`
- `add_dataset` with `dataset`
- `remove_dataset` with `dataset`
- `change_dataset` with `dataset`

Rules:

- `SCE-94` `<metadata_directory>/history.md` MAY be omitted by a system that publishes no change history.
- `SCE-95` If present, `history.md` MUST physically contain `specification_version` and `history`.
- `SCE-96` `history` MUST be an ordered list of release entries.
- `SCE-97` Each release entry MUST declare `version` and `changes`.
- `SCE-98` Each release entry's `version` MUST be a Semantic Versioning 2.0.0 string.
- `SCE-99` Release entries MUST appear in strictly increasing Semantic Versioning 2.0.0 precedence order, ignoring build metadata.
- `SCE-100` The last release entry's `version` MUST equal the collection's `version` in `typedmark.md` when the collection declares one.
- `SCE-101` Each entry in `changes` MUST declare `op` using one of the defined change operations.
- `SCE-102` A field operation MUST declare exactly one of `note_type` or `property_set`, naming the artifact that physically defines the field: `note_type` when the field is defined in a note-type schema, `property_set` when it is defined in a property set.
- `SCE-103` A `field` operand MAY be a dotted path to address a nested field inside an `object.fields` mapping.
- `SCE-104` A `change_*` operation records that the named block or artifact changed; it does not restate the new value, which lives in the governed artifacts themselves.
- `SCE-105` Every structural difference between two consecutive releases MUST be recorded by at least one change operation; a structural change that no operation records is a divergence between `history.md` and the current schemas.
- `SCE-106` A performed history replay MUST reconstruct the physically declared artifact and field inventory from its baseline and subsequent operations.
- `SCE-147` A replay check MUST NOT confuse inherited effective fields with physically declared fields.
- `SCE-148` The governed artifacts remain authoritative for the concrete content of each replayed block.
- `SCE-107` A validator MAY check this reconstruction invariant and report a divergence between `history.md` and the current schemas.
- `SCE-155` A history adopted after earlier releases MAY begin with a baseline entry enumerating its current physical inventory through the existing add operations.
- `SCE-108` When cutting a new release, a tool SHOULD generate candidate `changes` by comparing the previous version's state to the current state, and the author MUST confirm or correct any change that a structural comparison cannot classify unambiguously, in particular distinguishing a `rename_field` from a paired `remove_field` and `add_field`.

For example, `1.0.0-rc.2`, `1.0.0-rc.10`, and `1.0.0+linux` form a valid
release sequence. Appending `1.0.0+macos` would violate `SCE-99`: its precedence
equals that of `1.0.0+linux`. An exact duplicate version likewise fails this
ordering rule. Build metadata remains part of the version string used by
`SCE-100`; ignoring it for ordering does not change the final-version match.

## Migration and Updates

Updating a collection to newer versions of one or more of its source systems re-resolves the lineage, recomposes the collection, and migrates affected governed references and collection content to match the new effective artifacts.

Because a structural comparison cannot distinguish a rename from a removal paired with an addition, migration does not trust the version number and does not rely on a structural diff alone. It computes the concrete impact on the specific target collection by examining the new system together with the change history that produced it.

The update flow:

1. `SCE-109` Read the lineage from `typedmark.md` `composition.sources`.
2. `SCE-110` Resolve the new target version for each source system being updated.
3. `SCE-111` Recompose the collection deterministically at the new versions to obtain the new effective governed artifacts.
4. `SCE-112` Compute the structural impact on the specific target by comparing the collection's current effective governed artifacts to the recomposed artifacts.
5. `SCE-113` Reconcile the impact with available source history or explicitly reviewed migration classifications, so renames and retypes are not guessed from drops and additions.
6. `SCE-114` Produce an ordered migration plan of governed-reference and collection-content operations from the reconciled change set.
7. `SCE-115` Apply the migration plan to the affected governed references and collection content, then update `composition.sources` to the new versions.

Rules:

- `SCE-116` A tool MUST recompute migration impact against the actual target collection, because local overrides recorded on top of the lineage MAY change which source changes are relevant.
- `SCE-117` A tool MUST classify renames and retypes from explicit history operations or an explicitly reviewed migration classification, rather than guessing from a structural diff.
- `SCE-156` Missing or incomplete history MUST prevent automatic application of an unreviewed migration classification.
- `SCE-118` The collection-content effect of each change operation is defined in [Migration Effects](migration-effects.md).
- `SCE-119` After a migration completes, the collection MUST conform to the recomposed effective schemas, and `typedmark.md` `composition.sources` MUST record the new resolved versions.
- `SCE-120` A tool MUST NOT silently discard managed-note data; a migration step that cannot preserve data, such as an unclassifiable `retype_field`, MUST be reported for explicit resolution rather than applied destructively.
- `SCE-166` An update MUST NOT create, change, or remove notes or folders because of the `scaffold` of a source system's release, unless the user explicitly requests it.
- `SCE-167` A tool MAY list the starter notes that a new release adds.

## Composition Provenance

`typedmark.md` can define `composition` to record the systems this collection's structure was composed from. The lineage is both provenance and the reproducible recipe: recomposing the same sources at the same versions, under the metadata directory of the collection, gives the same artifacts again. It is also the input the update flow uses to migrate a collection to newer system versions. System composition, its deterministic merge semantics, and the migration flow are defined in [Systems, Composition, and Evolution](systems-composition-evolution.md).

This is an advanced system concern. Hand-authored Core Profile collections omit `composition`.

Example:

<!-- typedmark-example: fragment: Collection composition provenance. -->
```yaml
composition:
  sources:
    - name: "@acme/para-system"
      version: 1.2.0
    - name: dev-team-ai-context
      version: 0.3.0
```

Rules:

- `CM-123` `composition` MAY be omitted. A collection authored directly, without composing any system, omits it.
- `CM-124` If present, `composition` MUST physically contain `sources`.
- `CM-125` `composition.sources` MUST be a non-empty ordered list.
- `CM-126` The order of `composition.sources` is significant and defines the composition merge order defined in [Systems, Composition, and Evolution](systems-composition-evolution.md).
- `CM-127` Each source MUST declare `name` and `version`.
- `CM-128` A source `name` MUST follow the collection identity rules in [Collection Model](collection-model.md), including the scope and length rules.
- `CM-129` A source `version` MUST be a Semantic Versioning 2.0.0 string.
- `CM-130` A `name` MUST appear at most once in `composition.sources`.
- `CM-131` A source `name` MUST NOT equal the composing collection's own `name`.
- `CM-132` During composition or update, each source MUST resolve to one system with the declared name and version; validation of an already materialized collection does not re-resolve sources.
- `CM-133` A composed collection MUST remain self-contained: its materialized schemas, property sets, automation rules, datasets, saved views, and templates MUST be physically present under `metadata_directory`, and conformance MUST NOT require re-resolving `composition.sources`.
- `CM-134` `composition` records provenance only; it does not relocate, replace, or override any governed artifact physically present under `metadata_directory`.

### Valid System Definition

A collection root conforms as a valid system definition when:

1. `CR-1` `typedmark.md` is present at the root and valid under [Collection Model](collection-model.md).
2. `CR-2` `typedmark.md` declares the system fields `version` and `scaffold`, valid under [Systems, Composition, and Evolution](systems-composition-evolution.md).
3. `CR-3` Present history satisfies its artifact/version contract; optional replay follows `SCE-106` and `SCE-107`.
4. `CR-4` Every property set file under `<metadata_directory>/property-sets/`, if present, is valid under [Collection Model](collection-model.md), and every property set reference from `typedmark.md` or a note-type schema resolves.
5. `CR-5` Every schema file under `<metadata_directory>/schemas/`, if present, is valid under [Note Type Schemas](note-type-schemas.md).
6. `CR-6` Explicit and derived templates satisfy [Templates](relationships-headings-and-templates.md#templates).
7. `CR-59` Every automation file under `<metadata_directory>/automations/`, if present, is valid under [Collection Model](collection-model.md).
8. `CR-93` Every dataset file under `<metadata_directory>/datasets/`, if present, is valid under [Collection Model](collection-model.md).
9. `CR-89` Every saved-view file under `<metadata_directory>/views/`, if present, is valid under [Collection Model](collection-model.md), and every dataset reference from a saved view resolves.
10. `CR-91` Every saved-view reference from a template resolves.
11. `CR-94` Every dataset reference from a template resolves.
12. `CR-84` Every content expansion in a referenced template satisfies the template expansion contract in [Relationships, Headings, Templates, and Content Expansion](content-expansion.md#content-expansion).
13. `CR-87` Every template region in a referenced template satisfies the marker, descriptor, pairing, nesting, and identifier rules in [Template Drift Tracking](template-tracking.md#template-drift-tracking).

## Diagnostic Categories

These categories use the collection severity policy.

Rules:

- `CM-12` `name` SHOULD be unique to the system family it identifies.
- `CM-59` `invalid_composition` applies when composition provenance or a composition operation violates its applicable contract in this page, [Systems, Composition, and Evolution](systems-composition-evolution.md), or the vendor-metadata preservation rules in [Extensions and Capabilities](extensions.md).
- `CM-540` `invalid_system` applies when system fields or a system-definition requirement violate [Systems, Composition, and Evolution](systems-composition-evolution.md).
- `CM-541` `invalid_history` applies when `history.md` violates its history contract, including an inventory inconsistency found by a replay check.
