# Golden collection vectors

Each directory is one self-contained validation vector:

- `collection/` is the exact collection root a validator receives.
- `expected-validation-report.json` is the expected portable report defined in
  [Conformance and Roadmap](../../../conformance-and-roadmap.md#validation-reports).
- Optional `vector.json` records explicit negotiation preconditions and disabled
  capabilities, under the non-normative [runner guide](../../docs/conformance-runner.md#explicit-negotiation-context).
- Optional `query-cases.json` records standalone descriptors, exact operation
  versions, rule references, and normalized expected query outcomes under the
  [query runner guide](../../docs/conformance-runner.md#standalone-query-cases).
- Optional `write-cases.json` records writer operations with the files that they change,
  or the rule for which a tool writes nothing, under the
  [writer case guide](../../docs/conformance-runner.md#writer-cases). The systems that they use are in `systems/`.

Implementations should compare every machine-stable report field and the
canonical result order. The `message` strings are illustrative; `CR-36` makes
them explicitly unsuitable for exact machine comparison.

`bun run validate-fixtures` checks the vector layout, governed-artifact shapes,
schema, automation, dataset, and view basenames, template references, report shape, and result
ordering. It does not replace a conformance runner or infer the expected
semantic findings.

`core-valid` contains only Core artifacts. `optional-artifacts-valid` exercises
automation and dataset shapes with explicit capability declarations.
`yaml-core-valid` fixes scalar meaning across collection, schema and note version
directives. `yaml-core-invalid` rejects a legacy boolean word in a checkbox field;
the directive cannot switch the note to YAML 1.1 scalar resolution.
`yaml-terminal-valid` retains both final line breaks in a keep-chomp scalar;
`yaml-terminal-invalid` rejects a constant mismatch that losing one break would
otherwise hide. Their source frontmatter follows the existing Foundations grammar.
`explicit-type-property-set-valid` replaces the old folder-scope example with
explicitly selected types. Query evaluation remains a semantic-runner responsibility.
`unsupported-required-extension` exercises capability negotiation: a Core-capable
adapter that lacks the required illustrative extension must report incomplete
evaluation rather than conformance.

The additional capability cases are:

| Vector | Behavior exercised |
| --- | --- |
| `supported-required-extension` | An implemented exact requirement is included in the evaluated set. |
| `limited-required-extension` | The same known requirement remains required when explicitly disabled. |
| `unsupported-extension-version` | An unsupported build suffix is not replaced by an implemented version. |
| `missing-extension-dependency` | Views requires the exact Queries dependency even when Views cannot be evaluated. |
| `conflicting-extension-dependency` | Conflicting exact dependency versions invalidate the declaration. |
| `undeclared-reuse` | Conditional schema constraints require an explicit Reuse declaration. |

`vector.json` is outside the collection and is not a governed artifact. The
fixture gate validates its shape and consistency with the collection and
expected report; only an executable runner can check its capability preconditions.

`query-pilot-valid` is the supported-query pilot: its six cases exercise stored
versus effective values, relationships, ordering, limiting and grouping,
logical deletion, and semantic failures. The query descriptors remain outside
the collection and are supplied as explicit runtime inputs.

`views-valid` exercises governed dataset and saved-view query interpretation.
`views-invalid` reports duplicate dataset identities, an unknown presentation
column, and an unresolved dataset reference. Both require Queries and Views.
Their validation reports are complete even when semantic findings make them
invalid; missing interpretation is covered by separate negotiation cases.

`reuse-composition-valid` exercises collection defaults, abstract inheritance,
field removal, opt-in property sets, and full local replacement, including an
inherited condition and a dataset over concrete descendants.
`reuse-conditions-invalid` distinguishes effective comparisons from stored
presence and reports both a missing conditional value and conflicting matching
requirements. Neither vector materializes effective defaults into note files.

`derived-contracts-valid` combines stored computed names, note and template
expansions, dataset-backed dashboard content, and a valid automation declaration.
`derived-contracts-invalid` expects a protected-field automation assignment,
a stale computed value, and expansion drift to be reported independently.
These vectors exercise read-only validation, not automation execution,
template instantiation, expansion refresh, or destructive-action approval.

`authoring-tracking-valid` checks optional generator/immutable declarations and
an enrolled note whose static region matches its canonical template.
`authoring-tracking-invalid` keeps generator incompatibility, marker/receipt
structure, and independent template drift visible as separate findings. These
vectors never generate values, reconcile regions, or update baseline receipts.

`core-association-valid` exercises first-match association, stored predicates,
Unicode value comparison, exclusions, and empty versus absent frontmatter. Its
queries make managed-note membership and the winning concrete type observable;
an unclosed opening delimiter remains ordinary body content.
`core-association-invalid` reports invalid dynamic winners without falling back
and a stored type that disagrees with path association. Its query excludes the
untyped winners. `core-mapping-declarations-invalid` checks declared targets and
regular expressions even in an empty collection.

`core-fields-valid` and `core-fields-invalid` exercise the identifier, alias,
and mandatory-tag value contracts, including NFC tag matching without writes.
The invalid-field query cannot construct a conforming effective model.
`storage-valid` combines inherited storage, concrete/property-set fields,
timezone-local ISO week formatting, sparse defaults, and archive replacement.
`storage-invalid` distinguishes missing path values, unsafe substitutions, and
invalid resolved basenames. `storage-declarations-invalid` checks active and
archive placeholders without any notes, while `storage-timezone-invalid`
reports an invalid named timezone at the collection configuration.
`retyped-note-valid` keeps a note valid under `allow_other_h2: false` and a
`related_to` maximum of zero although its `typedmark-preserved` block contains a
heading and links: fenced preservation content is inert.

`system-plain-yaml-invalid` rejects a system definition whose vendor metadata
uses an explicit `!!set` tag (`SCE-159`); importers refuse such systems.

`field-states-invalid` rejects a lifecycle state naming a value outside the
field's `allowed_values`, while vocabulary-backed states on another type stay
valid.

`relationship-inverse-mismatch` pairs `related_tasks` and `related_projects`;
each one-sided link is an `inverse_mismatch` warning on the note missing the
back-link, so the collection stays valid.

`relationship-kinds-valid` lists a project's tasks with `contains` and an
acyclic `depends_on` diamond, with an inbound `contains` query.
`relationship-kinds-invalid` exceeds a `contains` maximum and reports every
note on a `depends_on` cycle, but not a note that only depends on the cycle.

`relationship-fields-invalid` rejects a relationship field admitting a target
not declared under its kind (FDR-164) and two fields of one kind admitting the
same target type (RHT-292).

`storage-linked-notes` stores a project's decision log beside it with
`{project:folder}/{project:name}`; a decision filed beside another project is a
path mismatch.

`storage-free-name-valid` keeps author-chosen names independent of `title`,
with a field-derived prefix and an archive folder that keeps the free name.
`storage-free-name-invalid` separates folder and affix mismatches, an empty free
name, and a free name failing `note_name_regex`.

`core-cardinality-valid` keeps property types and case-sensitive values distinct,
including an unused type with a zero maximum. `core-cardinality-invalid` combines
instant-equal datetime values with NFC-equal text under a collection-wide
declaration whose type has no notes. `core-count-range-invalid` exercises the
already-existing schema-level range check independently of note population.

`history-valid`, `history-unsupported-version`, and `history-best-effort` distinguish
history's own artifact version from the system release version. Unsupported
history prevents complete Systems evaluation; a newer compatible patch is
best-effort, not invalid solely because its version is newer.
`composition-provenance-invalid` checks duplicate/self-referencing source names
without trying to resolve external systems. These vectors do not claim history
replay or migration impact analysis.

`history-order-valid` checks numeric prerelease ordering through a stable release,
with build metadata ignored for precedence. `history-order-invalid` reports
`SCE-99` for distinct release strings with equal SemVer precedence.

`root-best-effort` distinguishes the root's newer declared edition from the
implemented edition recorded in the report; validation and its query remain
incomplete. `root-unsupported` records an unsupported root without claiming
child contract evaluation, and its query reports the unavailable configuration.
These are read-only version/report boundary checks under `CR-25` and `CR-102`.

`scaffold-references-valid` resolves a starter note to an inherited concrete
type. `scaffold-references-invalid` reports missing and abstract targets under
`SCE-17`; `scaffold-references-unavailable` withholds Systems evaluation when
the target's Core version cannot be interpreted. No scaffold is materialized.

`template-placeholders-valid` distinguishes unresolved template placeholders from
concrete nested defaults. `template-values-invalid` checks non-placeholder field
values. `scaffold-template-override-invalid` prevents caller values from hiding an
invalid override template. These vectors remain read-only; import materialization
and source preservation are exercised separately in the tooling tests.

`headings-commonmark-valid` combines nested headings, multiline setext text,
matching fence lengths, literal trailing hashes, and NFC comparisons.
`headings-constraints-invalid` distinguishes H1, required/optional H2 counts,
undeclared headings, and list-order findings by their owning rules.

`nested-links-valid` distinguishes stored nested links from effective defaults
without adding relationship instances. `nested-links-invalid` reports missing
targets, incompatible target types, root escapes, and asset targets using
logical dotted field paths, including fields within list items.

`unknown-field-contexts` retains warning policy while using portable logical
paths for unknown list-item fields. Names with no field-path encoding remain
in the message without an ambiguous optional field context.

`note-link-entities-valid` checks Markdown entity decoding in fields and bodies,
relationship target deduplication, and exclusion of an entity-encoded external
scheme despite an existing lookalike note. `note-link-entities-invalid` reports
collection-root traversal after decoding entity-encoded path separators.

`note-link-percent-valid` checks one-pass percent decoding and excluded malformed
decoys. `note-link-percent-invalid` records malformed target/fragment findings
for bodies and nested fields, with no invalid-link relationship contribution.
`note-link-percent-suppressed` keeps its configured report empty while the
standalone query still refuses the invalid link model.

`uri-syntax-valid` checks generic URI fields, encoded note/asset targets and
unchanged URI projection values. `uri-syntax-invalid` distinguishes URI field
failures from note-target encoding and relationship-count failures, including
a query whose admitted note cannot provide valid URI field values.
`uri-syntax-defaults-invalid` checks malformed URI defaults, constants and allowed
values without notes.

`note-link-unicode-valid` accepts encoded anchors and URI fields with fragments
and arbitrary well-formed encoded octets. `note-link-unicode-invalid` reports
non-UTF-8 target/anchor bytes under `NL-11` without creating relationship instances.
`note-link-unicode-suppressed` keeps the configured report empty while a standalone
query still rejects that invalid link model. Anchor heading/block interpretation
has separate library regressions; matching an existing anchor is not a conformance
requirement.

`note-link-fragment-valid` checks encoded heading text and the leading block
marker. `note-link-fragment-invalid` rejects raw Unicode, spaces and punctuation
under NL-6; those links do not create relationship instances.
`note-link-fragment-suppressed` retains query blocking with displayed findings off.

`archive-markers-valid` archives a note by its folder without a stored
`archived` value, and its query cases select it by the derived value.
`archive-markers-invalid` shows that the archive storage still checks the year
folder, and that a stored `archived: false` wins over the marker.
`archive-markers-undeclared` uses markers without their extension: they are
reported and not applied.

`translations-valid` holds two languages and an entry that matches no text, which
is no failure. `translations-invalid` has a text that appears twice, once with a space
at its end, and a file whose name is not its identifier. `translations-undeclared`
uses a translation without the extension.
`translations-older-line-valid` adds a translation to a collection of the `0.1` line.

`query-unreadable-notes` types tasks by tag and holds two tasks whose
frontmatter cannot be parsed, so their type cannot be known: queries that admit
tasks report them under `unreadable` (`QRY-5`), never in `skipped`, because
they lie in the task storage folder (`QRY-7`). A query over captures does not
name them, and a broken note in `Books/`, which no type stores, is named by no
query. A note typed by its folder with broken frontmatter is still left out and
listed in `skipped` (`CM-619`). The expected report lists each
`invalid_note_frontmatter` finding, which is what allows these notes in a
golden collection.

`inline-lexer-unicode-valid` keeps code-contained links excluded beside escaped
astral characters, including a backslash before a code span's closing delimiter
and links inside HTML-contained prose. `inline-lexer-backticks-invalid` exposes a
root-escaping wikilink after an unmatched backtick run while excluding its balanced
code-span control. These are extraction checks, not rendering requirements.

The reference adapter now supports Views, so the historical
`missing-extension-dependency` and `conflicting-extension-dependency` negotiation
preconditions no longer apply to it. The runner records them as not run instead
of changing capabilities to match their expected reports.

## Core rule coverage

Each vector below holds small cases for rules that no vector above reports. The
file name, title or description of an artifact or a note says which case it is. Files
with a name that starts with `Valid` or `valid` are near misses: they give no finding.

| Vector | Behavior exercised |
| --- | --- |
| `field-types-invalid` | Stored values with the wrong YAML type, one for each checked field type. |
| `field-constraints-invalid` | Slug, regex, blank, empty-object and bound violations, and an absent field with no effective value. |
| `field-definitions-invalid` | Field definitions with wrong bounds, equal allowed values, a wrong null default, or an unknown vocabulary or target. |
| `computed-definitions-invalid` | Expression syntax errors and wrong sources of `computed` and `from_date` fields. |
| `computed-values-invalid` | A null source, and a computed result that breaks the constraints of its field. |
| `schema-inheritance-invalid` | Missing and concrete parents, inheritance cycles, missing effective storage, and an undeclared condition field. |
| `property-set-references-invalid` | A wrong property-set file name, and wrong opt-in, exclusion and field-removal references. |
| `default-property-set-missing` | A collection default that names no property-set file. |
| `relationship-definitions-invalid` | Unknown targets, one target under two kinds, a wrong count range, and wrong inverse fields. |
| `heading-declarations-invalid` | A repeated heading text, a text in both lists, and an undeclared capture heading. |
| `storage-placeholders-invalid` | Wrong placeholder names, formats and positions in storage patterns. |
| `storage-paths-unresolved` | Stored values that give no safe path, and links that reach no managed note. |
| `storage-safe-names-valid` | Titles, a folder, and a prefix that the `safe` format changes to names that every system holds. |
| `storage-safe-names-invalid` | Notes that do not have their safe name, a title of which nothing is left, and fields that cannot use the format. |
| `storage-safe-names-older-line-invalid` | The `safe` format in a type of the `0.3` line. |
| `note-link-fields-invalid` | Field values that are not one internal link, and ambiguous names in a field and in a body. |
| `duplicate-ids-invalid` | One `id` in notes of two types. |
| `fixed-mapping-targets-invalid` | Fixed mappings to an abstract type and to a missing type, without notes. |
| `template-files-invalid` | Missing explicit templates, inherited or named by a scaffold note, and an undeclared template field. |
| `system-fields-missing` | A `system_definition` target without `version`. |
| `history-version-mismatch` | A last history release that differs from the collection `version`. |
| `mandatory-tags-collection-invalid` | Collection tags that are equal after NFC normalization. |
| `mandatory-tags-type-invalid` | Note-type tags that are equal after NFC normalization, beside tags that differ in case. |
| `note-encoding-invalid` | A note that is not valid UTF-8, beside a note with a byte-order mark. |
| `newer-version-unknown-construct` | An unknown expansion key under a newer patch version: a warning and incomplete evaluation. |

## Optional contracts rule coverage

These vectors report rules of the optional contracts that no vector above
reports. Each broken case has its own file, expansion, or query case, and the valid
neighbours in the same collection give no finding.

| Vector | Behavior exercised |
| --- | --- |
| `automation-references-invalid` | Unknown and abstract types in scopes and `create_note`, and age, state, and trigger-value operands on fields that do not support them. |
| `expansion-markers-invalid` | Marker lines, pairing, nesting, identifiers, and descriptor keys; markers in code and escaped hyphens stay valid. |
| `expansion-states-invalid` | Pending and materialized states in templates and notes, and references other than `value` in `render.item`. |
| `expansion-sources-invalid` | Values that cannot be rendered, and unresolved links, fields, types, and columns of the relationship, field, query, and view sources. |
| `template-region-markers-invalid` | Region marker lines, pairing, identifiers, and descriptors, and regions and expansions that contain one another. |
| `template-receipts-invalid` | Receipts in a template, in an untyped note, or stored as a list, and a region marker without a receipt. |
| `dataset-columns-invalid` | Undeclared, heterogeneous, and possibly absent columns, and missing, null, and list row identities. |
| `view-columns-invalid` | An invalid dataset behind a view, repeated and undeclared columns, board values, and a writable rank on an immutable field. |
| `version-mismatch-invalid` | Datasets, views, and expansions that differ in version from the query, dataset, or view they use; the newer artifacts make the evaluation incomplete. |
| `query-errors` | Standalone queries that fail on types, field paths, predicates, conversions, ordering, or grouping, beside queries that succeed. |
| `tag-values-invalid` | One tag error in each note: a repeated or misspelled entry, an entry that is not a string, and one outside its vocabulary. |
| `size-bounds-invalid` | Text lengths and item counts below and above their bounds. |
| `list-allowed-values-invalid` | List items outside `allowed_values` or a vocabulary, and an allowed value of the wrong item type. |
| `datetime-gap-invalid` | Local times that the clock skips or repeats, beside a date that does not exist. |
| `object-children-invalid` | Absent, null, and wrongly typed children, each one reported on its own field path. |
| `property-set-headings-invalid` | Heading entries of property sets as texts and as mappings, repeated or both required and optional. |
| `note-count-invalid` | Too few and too many notes of a type, reported on its schema. |
| `template-path-invalid` | A template path that repeats the metadata directory, reported on its schema. |
| `scaffold-template-path-invalid` | The same path error in a scaffold note, reported on `typedmark.md`. |
| `tracking-receipts-invalid` | Receipts with a wrong key, digest, or marker, and with both keys or none. |
| `expansion-ambiguous-links` | Outbound and inbound relationship sources that keep their targets beside an ambiguous link. |
| `query-newer-link-target` | Queries that leave out a note that links to a type of an unimplemented line, and that keep the other notes. |
| `newer-query-version-invalid` | A dataset, a view, and an expansion with a newer query; the evaluation is incomplete. |
| `overlapping-rules-invalid` | Errors that break two rules, each with the one result that `CR-115` asks for. |
| `template-region-nesting-invalid` | One result for a nested region, malformed marker lines, and marker text that is no marker. |
| `expansion-target-schema-invalid` | Outbound and inbound relationship sources that depend on an invalid schema, beside sources that do not. |

## Rules of the 0.5 line

These vectors decide between two readings of a rule that edition 0.5.0 adds or settles.
Some have [writer cases](../../docs/conformance-runner.md#writer-cases).

| Vector | Behavior exercised |
| --- | --- |
| `note-link-separators-valid` | Wikilinks with an escaped pipe or with spaces around the target, in a table, in text, and in a field. A rename changes only their target. |
| `note-link-separators-invalid` | A backslash that belongs to the target: two of them, or one without a display text. A target of only spaces, and a space before the anchor. |
| `note-link-file-names-valid` | Wikilinks by name with `.md`: after the name pass and before the alias pass, with a tiebreaker and with `targets`. A rename keeps the extension only in a link that resolved by the file name, or makes a path. |
| `note-link-file-names-invalid` | Two notes with the file name, another case of the extension, a Markdown link from another folder, and a note that `targets` leaves out. |
| `query-effective-values-valid` | Each value predicate matches the default value of a field that a note omits, `exists` does not, and the projection is null. `equals` with null matches an omitted nullable field. |
| `expansion-number-range-invalid` | Numbers above the binary64 range fail; the largest power of ten below it, and a large integer in an `integer` field, are rendered. An integer in a `number` field is rendered as its binary64 value. |
| `link-names-rewritten` | A link by alias gets the file name. A field with `targets` gets a path when only the field would find the note. |
| `expansion-links-renamed` | A rename and a new note with the name of a link change the target of the link in a start marker, and nothing else there. A marker in a code block and a link that reaches nothing stay. |
| `metadata-directory-kept` | A collection with `_types` updates one system and adds another one, each with its own name for that directory. The two systems cannot be composed into a new collection. |
| `task-item-status-valid` | Views that may write `status` and `checked`. A tick changes one character, refreshes `updated_at` and an `auto` expansion, and writes nothing into another text. Also a note that lists its own items, a byte-order mark, an omitted `updated_at`, and a type of the `0.4` line. |
| `task-item-code-points-valid` | A status is one code point as the file stores it, so an emoji of two is none. |
| `task-item-status-invalid` | `writable: true` on another item property and on a field. |
| `task-item-status-older-line-invalid` | A view of the `0.4` line with a `writable` presented field. |
