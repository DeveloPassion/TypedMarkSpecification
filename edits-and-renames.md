---
title: Edits and Renames
parent: TypedMark
nav_order: 9
audience: advanced
---

# Edits and Renames

Audience: tool authors writing managed notes.

Authoritative for:

- the fidelity of edits to an existing note's frontmatter
- rewriting internal note links when a note is renamed or moved
- moving a note's own folder with it
- re-filing notes whose storage patterns read an edited value
- keeping both sides of an inverse field in step
- creating a note and deleting one without breaking other notes
- adding text under a heading

See also:

- [Managed Notes and Properties](managed-notes-and-properties.md#canonical-field-materialization): the baseline every writer follows (`MN-101`, `MN-307`, `MN-308`)
- [Note Links](note-links.md): link forms and target resolution
- [Note Type Schemas](note-type-schemas.md#storage-rules): storage patterns, free names, and notes stored beside a linked note
- [Note Re-typing](note-retyping.md): converting a note to another type
- [Migration Effects](migration-effects.md): moves caused by schema changes

This is an optional writer contract. A tool that claims it gives these
guarantees for every creation, edit, rename, move, hard deletion, and addition of
text under a heading it performs on its own. Read-only
validators are unaffected, and a collection declares nothing to benefit.

## Edit Fidelity

Notes stay readable by every tool only if writing through one of them does not
reformat what another wrote. An edit changes the keys it assigns or removes and
nothing else: other keys keep their order, quoting, and comments, and the body
is untouched. A key the edit adds goes where the note type declares it, so
notes written by hand and by tools look alike.

Setting `status` to `done` and adding `date_completed`, which the type
declares right after `status`, leaves the comment, the quoting, and the order
of every other key as they were:

<!-- typedmark-example: body: Frontmatter before and after an edit that assigns one key and adds another. -->
```markdown
---
note_type: task
# Agreed with the client
due: '2026-11-02'
status: active
priority: high
---
```

<!-- typedmark-example: body: The same frontmatter after the edit. -->
```markdown
---
note_type: task
# Agreed with the client
due: '2026-11-02'
status: done
date_completed: 2026-10-28
priority: high
---
```

Rules:

- `ER-1` An edit MUST leave the text of every frontmatter entry it does not assign, complete under `ER-6`, rewrite under `ER-7` or `ER-10`, or remove unchanged, including its position, scalar style, quoting, and the comment lines directly above it.
- `ER-2` An edit assigning an existing key MUST keep that key's position and the comment lines directly above it.
- `ER-3` A key the edit adds MUST follow the nearest present key that precedes it in the effective frontmatter's declared order, or end the frontmatter when no such key is present.
- `ER-4` Removing a key MUST remove its entry and the comment lines directly above it, and nothing else.
- `ER-5` An edit of frontmatter MUST keep the frontmatter delimiters, the line-ending convention, any byte-order mark, and the body unchanged, except for the links that `ER-7` and `ER-10` rewrite.
- `ER-6` An edit MUST NOT normalize, reorder, or materialize keys it does not assign, unless normalization was explicitly requested or `FDR-69`, `FDR-233`, or `FDR-298` requires the value of the key.

## Inverse Links

Two fields with `inverse` store one relationship on two notes
([`RHT-296`](relationships-headings-and-templates.md#relationship-model)). An edit
of one side alone leaves a one-sided link, so the writer changes both sides in one
operation. Only the links that the edit adds or removes have an effect. The contract
covers the notes of both lines.

The action `Send the offer` belongs to the meeting `Kickoff`, whose `actions` lists
it. Setting `meeting` of the action to `Review` removes the action from the list
of `Kickoff` and adds it at the end of the list of `Review`. When `Review` already
lists it, that list stays as it is.

Rules:

- `ER-27` An edit adds or removes a link of a field with `inverse` when the set of notes that the field reaches gains or loses a note; another spelling of a link that stays is neither.
- `ER-19` When an edit removes a link from a field with `inverse`, the writer MUST remove every link back to the edited note from the inverse field of the note that the link reached.
- `ER-20` When an edit adds a link to a field with `inverse`, the writer MUST make the inverse field of the note that it reaches link back to the edited note, at the end of a list.
- `ER-21` When that inverse field has `type: link` and already holds another link, the new link MUST replace it, and a note that the old one reached MUST lose its link to the changed note.
- `ER-22` A link that the edit neither adds nor removes MUST keep its other side as it is, also when that side is missing.
- `ER-23` An edit MUST NOT add or remove a link of a logically deleted note other than the edited one, and the links of an edited note that is logically deleted after the edit MUST NOT change another note.
- `ER-24` When an edit restores a logically deleted note, its links count as added, except that `ER-21` MUST NOT replace a link of another note.
- `ER-25` An inverse field that loses its last link under `ER-19` or `ER-21` MUST keep its key, with an empty list for a list field and null for a link field.
- `ER-26` The changes of all notes under `ER-19` to `ER-25` MUST be part of the one operation of `ER-14`; when one of these changes would change an immutable value, or give another note a result of severity `error`, other than an `inverse_mismatch` that `ER-24` leaves, the writer MUST write nothing and report why.

## Renames and Moves

Renaming or moving a note must not break the links that reach it. Every link
that resolved to the note is rewritten to resolve to its new path, changing
only the target: the link keeps its form, label, anchor, and embed marker. A
link by name, by `id`, or by an alias gets the file name when that name reaches the note, and
becomes a path otherwise. In a field with `targets`, the name must also reach it for a
reader that does not know the field. Links to other notes keep resolving to the notes they reached
before, including relative links inside the moved note itself.

Renaming `Projects/Launch.md` to `Projects/Go-live.md` rewrites
`[[Launch#Scope|the scope]]` to `[[Go-live#Scope|the scope]]` and
`[plan](../Projects/Launch.md)` to `[plan](../Projects/Go-live.md)`, in
frontmatter link fields and bodies alike. An expansion can read a field of the note
through `"note":"[[Launch]]"` in its start marker. That link becomes `[[Go-live]]` too, and
the rest of the marker keeps its text. A new name such as `A--B` needs a JSON escape
there, because the marker cannot hold two hyphens in a row (`RHT-175`).

Rules:

- `ER-7` Renaming or moving a note MUST rewrite every internal note link, in frontmatter or in a body, that resolved to the note before the change, so that it resolves to the note at its new path.
- `ER-8` A rewritten link MUST keep its form, display text, anchor, and embed marker, a wikilink MUST also keep its separator and the white space that `NL-43` leaves out, a path target MUST keep its relative or root-relative style, and a path target, or a name target that resolved through the file-name pass of `NL-18`, MUST keep the presence or absence of its `.md` extension, except that a path target without it gets it when the target would not resolve to the note otherwise.
- `ER-9` A rewritten name target MUST become the file name that the note or asset has after the change, for a note without `.md` unless `ER-8` keeps it, when that name resolves to it from the containing note, and in a field with `targets` also without the limit of `FDR-163`; it MUST otherwise become a root-relative path, with `.md` when the path would not resolve to the note without it.
- `ER-10` Every other link that resolved before the change MUST still resolve to the same note or file afterwards, rewritten as `ER-8` and `ER-9` describe when the change would otherwise break or redirect it.
- `ER-11` Links that did not resolve before the change, including ambiguous ones, MUST NOT be rewritten.
- `ER-49` `ER-7` to `ER-11`, also where `ER-17` and `ER-33` apply them, `ER-36`, and `ER-37` MUST cover the link in the `note` key of a `note_field` source of an expansion in a note, and the writer MUST change nothing in that start marker but the target of the link.

## Re-filing

Storage patterns can read a note's own values, such as a date, and the folder
or name of a linked note. When an edit changes such a value, the note moves to
the path its storage rules now give, and notes stored beside it follow. The
whole change is one operation: the edit, every move, and every link rewrite are
written together, or nothing is.

Rules:

- `ER-12` When an edit changes a value its note's effective storage rules read, the writer MUST move the note to the path those rules now resolve, keeping a free name under `NTS-183`.
- `ER-13` Moving a note MUST also move every note whose storage resolves through it by `{field:folder}` or `{field:name}` (`NTS-184`, `NTS-186`), repeating until no further note moves.
- `ER-14` An edit, rename, or move and every move and link rewrite it requires MUST be written atomically; when a target path is taken or any of them cannot be applied safely, the writer MUST write nothing and report why.
- `ER-15` A writer SHOULD offer a preview before writing, listing the notes it will create, move, change, or delete and the links it will rewrite.

## Note Folders

A note in a folder of its own ([`NTS-198`](note-type-schemas.md#storage-rules))
usually owns that folder: its attachments, canvases, and other notes live
there with it. When the note moves to another folder of its own, the whole
folder goes with it, and every file keeps its place relative to the note. A
caller can ask to move only the note. When the note leaves its folder for a
path outside one, nothing else can follow it, so the other files stay and the
writer says so.

Renaming `Projects/Launch/Launch (Project).md` to
`Projects/Go-live/Go-live (Project).md` also moves `Projects/Launch/Board.canvas`
to `Projects/Go-live/Board.canvas`, and rewrites every link to either file.

Rules:

- `ER-16` When a note in its own folder moves to a path in its own folder, the writer MUST move every other file and subfolder of the old note folder with it, keeping each path relative to the note, unless the caller explicitly asks to move only the note.
- `ER-17` `ER-7` to `ER-11` and `ER-14` MUST apply to every file a note-folder move carries as they apply to the note.
- `ER-18` A writer whose change leaves other files in the folder a note left MUST list those files in its preview and report.

## Creating a Note

A new note can change what other notes say. Its links need their other side, a link
that reached nothing can now reach it, and a name that was unique can become
ambiguous. The writer settles all of this in the operation that creates the note.
Its path and first values follow [Storage Rules](note-type-schemas.md#storage-rules)
(`NTS-148` to `NTS-152`) and [Templates](relationships-headings-and-templates.md#templates).

Creating the action `Send the offer` with `meeting: "[[Kickoff]]"` also adds the
action to the list `actions` of `Kickoff`. When another meeting already lists
`[[Send the offer]]`, two meetings claim an action that belongs to one, so the writer
creates nothing and says why. A title such as `A/B testing`, filed as `A-B testing.md`,
is stored, because the file name alone does not give it back.

Rules:

- `ER-28` A writer creating a note MUST store every value its caller gives, including a `title` that differs from the note's name part.
- `ER-29` When the body of the template lacks an effective required H2, the writer MUST add that heading with an empty section, at the place `ER-41` gives; when `require_h1_title` is `true` and the body has no H1, it MUST put an H1 with the effective title at the start of the body.
- `ER-30` Every link that a created note stores in a field with `inverse` counts as added under `ER-20` to `ER-26`.
- `ER-31` When the creation makes a link in a field with `inverse` of another note reach the created note, the field admits the type of the created note, and that other note is not logically deleted, the writer MUST make the created note link back to it.
- `ER-32` When `ER-31` needs a second link in a field of `type: link`, the writer MUST write nothing and report why.
- `ER-33` `ER-10`, `ER-11`, and `ER-14` MUST apply to a creation, so a link that reached another note before still reaches it.
- `ER-34` When the creation would give the created note a result of severity `error`, or another note or an artifact one that it did not have, the writer MUST write nothing and report why, with each value and name it still needs; an importer that creates the notes of `scaffold.notes` follows `SCE-44` to `SCE-48` instead.

## Deleting a Note

Hard deletion removes the file (`MN-59`), and every link to it loses its target. A
field with `inverse` holds one side of a relationship that ends with the note, so the
writer removes that link. Any other link is text that its author wrote: it stays, and
the caller decides with the list of these links in hand.

Deleting the action `Send the offer` takes it out of the list `actions` of `Kickoff`.
The sentence "See `[[Send the offer]]`" in another note stays, and the writer names
it before it deletes anything.

Rules:

- `ER-35` A writer that hard-deletes a note MUST remove every link to it from the fields with `inverse` of all other notes, logically deleted ones included, and `ER-25` applies to a field that loses its last link.
- `ER-36` The writer MUST NOT change another link that reached the deleted note.
- `ER-37` Before it writes, the writer MUST list each link of `ER-36`, also one that would then reach another note, and each other file in the deleted note's own folder.
- `ER-38` When that list is not empty, the writer MUST write nothing until its caller accepts it.
- `ER-39` `ER-14` MUST apply to a hard deletion, and when the deletion would change an immutable value, or give another note or an artifact a result of severity `error` for anything but a link on the accepted list, the writer MUST write nothing and report why.
- `ER-47` In the operation of `ER-14`, a writer MUST refresh each `auto` expansion that its change makes stale and whose source it can evaluate, and MUST report that it did not evaluate the others; `ER-5`, `ER-7` to `ER-11`, `ER-36`, `ER-44`, and `ER-45` do not cover the region of an expansion that it refreshes, and an `expansion_drift` that remains does not stop the write under `ER-26`, `ER-34`, or `ER-39`.
- `ER-48` An operation that creates or deletes several notes MUST be judged on its complete result, and `ER-35` and `ER-37` do not cover a link in a note that the operation also deletes.

## Adding Text under a Heading

A tool that captures a thought or logs an event adds text to a note that a person
also writes. The text goes to the end of what stands directly under the heading,
before its first subheading, and nothing else in the body changes. A type names its
usual place with `capture_h2` (`RHT-303`).

Adding `- Call Ana` under `Log` puts the item at the end of the list, above the
subheading:

<!-- typedmark-example: body: A note body before and after an item is added under a heading. -->
```markdown
## Log

- Offer sent

### Decisions
```

<!-- typedmark-example: body: The same body after the addition. -->
```markdown
## Log

- Offer sent
- Call Ana

### Decisions
```

Rules:

- `ER-40` Text added under a heading MUST follow the last non-blank line between that heading and the next heading of any level, or the start marker of the expansion or template region that holds that next heading; it follows the heading itself when there is no such line, and the first heading with the level and the text counts when the body has several.
- `ER-41` When the text goes under an H2 that the note type declares and the body lacks, the writer MUST add that H2 before the H2 that comes first in the body among those declared after it in the same list, or before the start marker of the region that holds this one, or at the end of the body when there is none.
- `ER-42` When the body lacks a heading that the note type does not declare, the writer MUST write nothing and report why, unless its caller asks for the heading and the note type permits it; the heading then goes at the end of the body.
- `ER-43` The writer MUST put one blank line before the added text, except before an item of the list that it follows, and one after it when a heading or region would follow directly; the blank lines that the body had stay after the added text.
- `ER-44` The writer MUST leave every other line of the body unchanged and use the line-ending convention of the note.
- `ER-45` A heading in the added text MUST be deeper than the heading that the text goes under, and every heading, link, and marker that the body had MUST be read as before the write, and the addition MUST NOT give the note a result of severity `error` that it did not have; otherwise the writer MUST write nothing and report why.
- `ER-46` A writer MUST NOT add text inside an expansion, a tracked template region, or a preservation block; when `ER-40` or `ER-41` gives such a place, the writer MUST write nothing and report why.
