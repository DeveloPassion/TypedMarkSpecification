#!/usr/bin/env bun
/**
 * Validate the TypedMark fixture files against the JSON Schemas.
 *
 * Fixtures are governed artifacts: Markdown files whose YAML frontmatter is the
 * governed content (the frontmatter is extracted per the Frontmatter Block
 * Grammar and validated against the matching artifact schema; the body is
 * ignored), plus plain-JSON contracts such as content-expansion and
 * template-region descriptors, template-tracking receipts, the marketplace
 * catalog, and portable validation reports.
 *
 * It also validates explicitly classified examples from the specification pages:
 * artifact shapes, fragment syntax, and classification of Markdown body examples.
 *
 * Expectations:
 * - every fixture under fixtures/valid/ passes its artifact schema
 * - every fixture under fixtures/invalid-shape/ fails its artifact schema
 * - every fixture under fixtures/invalid-semantic/ passes its artifact schema
 *   (they are invalid only under the semantic layer described in
 *   docs/schema-boundary.md)
 * - every collection under fixtures/golden/ has a valid self-contained layout
 *   and a shape-valid, canonically ordered expected validation report
 *
 * Usage: bun schema/validate-fixtures.ts (or: bun run validate-fixtures)
 */

import { existsSync, readdirSync, readFileSync } from "node:fs";
import { basename, extname, join, relative, sep } from "node:path";
import { Ajv2020, type ValidateFunction } from "ajv/dist/2020";
import { Lexer, type Token } from "marked";
import { isMap, parse as parseYaml, parseDocument } from "yaml";
import ruleRegistry from "../scripts/rule-registry.json";
import definitions from "./json-schema/defs.schema.json";
import type { RuleRegistry } from "../scripts/lint-rule-ids";
import { shapeValue } from "./shape-value";

const SCHEMA_DIR = join(import.meta.dir, "json-schema");
const FIXTURE_DIR = join(import.meta.dir, "fixtures");
const GOLDEN_DIR = join(FIXTURE_DIR, "golden");
const ROOT = join(import.meta.dir, "..");

// FND-25 fixes resolution even when a directive overrides the default version.
// Keep explicit known tags; only implicit merge behavior stays disabled.
// https://eemeli.org/yaml/#schema-options
const YAML_CORE_OPTIONS = {
  version: "1.2",
  schema: "core",
  resolveKnownTags: true,
  merge: false,
  uniqueKeys: true,
} as const;

const SPEC_PAGES = [
  "index.md",
  "manifesto.md",
  "getting-started.md",
  "foundations.md",
  "extensions.md",
  "collection-model.md",
  "note-type-schemas.md",
  "field-definition-reference.md",
  "field-conversions.md",
  "note-retyping.md",
  "edits-and-renames.md",
  "effective-schema.md",
  "managed-notes-and-properties.md",
  "note-links.md",
  "relationships-headings-and-templates.md",
  "systems-composition-evolution.md",
  "migration-effects.md",
  "conformance-and-roadmap.md",
  "quick-reference.md",
  "schema-reuse.md",
  "property-sets.md",
  "queries.md",
  "items.md",
  "archive-markers.md",
  "translations.md",
  "datasets-and-views.md",
  "expressions.md",
  "authoring.md",
  "template-tracking.md",
  "content-expansion.md",
  "automation-artifacts.md",
  "automation-runtime.md",
  "automation-reports.md",
  "marketplace-catalog.md",
];

const ARTIFACT_SCHEMAS: Record<string, string> = {
  "automation-event": "automation-event.schema.json",
  "automation-run-report": "automation-run-report.schema.json",
  automation: "automation.schema.json",
  typedmark: "typedmark.schema.json",
  "note-type": "note-type.schema.json",
  "property-set": "property-set.schema.json",
  history: "history.schema.json",
  dataset: "dataset.schema.json",
  translation: "translation.schema.json",
  query: "query.schema.json",
  view: "view.schema.json",
  expansion: "expansion.schema.json",
  "template-region": "template-region.schema.json",
  "template-tracking": "template-tracking.schema.json",
  marketplace: "marketplace.schema.json",
  "validation-report": "validation-report.schema.json",
  "effective-schema": "effective-schema.schema.json",
};

function readUtf8File(path: string): string {
  const bytes = readFileSync(path);
  try {
    // Preserve the BOM for caller-specific handling: Markdown consumes it once,
    // while JSON keeps its existing parse behavior. Never replace invalid bytes.
    // https://nodejs.org/api/util.html#new-textdecoderencoding-options
    return new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(bytes);
  } catch (error) {
    if (error instanceof TypeError) throw new Error(`${path}: input is not valid UTF-8`);
    throw error;
  }
}

export function buildValidators(): Record<string, ValidateFunction> {
  const ajv = new Ajv2020({ allErrors: true, strict: false });
  const idsByFile: Record<string, string> = {};
  for (const file of readdirSync(SCHEMA_DIR)) {
    if (!file.endsWith(".schema.json")) continue;
    const schema = JSON.parse(readUtf8File(join(SCHEMA_DIR, file)));
    ajv.addSchema(schema);
    idsByFile[file] = schema.$id;
  }
  const validators: Record<string, ValidateFunction> = {};
  for (const [prefix, file] of Object.entries({
    ...ARTIFACT_SCHEMAS,
    "conformance-vector": "conformance-vector.schema.json",
    "conformance-query": "conformance-query.schema.json",
    "conformance-write": "conformance-write.schema.json",
  })) {
    const validate = ajv.getSchema(idsByFile[file]!);
    if (!validate) throw new Error(`schema ${file} did not compile`);
    // Preserve AJV's live errors/schema metadata while projecting call inputs.
    // https://ajv.js.org/api.html
    validators[prefix] = new Proxy(validate, {
      apply(target, receiver, args) {
        return Reflect.apply(target, receiver, [shapeValue(args[0]), ...args.slice(1)]);
      },
    });
  }
  return validators;
}

function validatorFor(validators: Record<string, ValidateFunction>, fixture: string): ValidateFunction {
  for (const [prefix, validate] of Object.entries(validators)) {
    if (fixture.startsWith(prefix)) return validate;
  }
  throw new Error(`cannot map fixture ${fixture} to an artifact schema`);
}

function extractFrontmatter(text: string, required = true): unknown {
  const lines = text.split(/\r\n?|\n/);
  if (lines[0]?.replace(/^﻿/, "") !== "---") {
    if (!required) return {};
    throw new Error("fixture has no frontmatter block");
  }
  const end = lines.findIndex((line, index) => index > 0 && (line === "---" || line === "..."));
  if (end === -1) {
    if (!required) return {};
    throw new Error("fixture frontmatter block is not closed");
  }
  // Preserve the YAML content newline before the exact closing delimiter,
  // including the blank lines retained by a final keep-chomp scalar.
  const yaml = lines.slice(1, end).join("\n") + (end > 1 ? "\n" : "");
  const document = parseDocument(yaml, YAML_CORE_OPTIONS);
  if (document.errors.length) throw document.errors[0];
  if (document.contents === null) return {};
  if (!isMap(document.contents)) throw new Error("frontmatter must be a mapping");
  const value = document.toJS();
  // A YAML mapping-shaped tag can materialize a Set rather than a mapping.
  if (value === null || typeof value !== "object" || Array.isArray(value) || ![null, Object.prototype].includes(Object.getPrototypeOf(value))) {
    throw new Error("frontmatter must be a mapping");
  }
  return value;
}

export function validateExamples(text: string, pageName: string, validators: Record<string, ValidateFunction>, failures: string[]): number {
  let checked = 0;
  const newlineCount = (value: string) => value.split("\n").length - 1;
  const eligible = new Set(["yaml", "yml", "json", "markdown", "md"]);

  function visit(tokens: Token[], startLine: number): void {
    let line = startLine;
    let pending: { kind: string; schema?: string; line: number } | undefined;
    for (const token of tokens) {
      const tokenLine = line;
      line += newlineCount(token.raw);
      if (token.type === "space") continue;
      const label = `${pageName}:${tokenLine}`;
      const lang = token.type === "code" ? token.lang?.trim().split(/\s+/)[0]?.toLowerCase() : "";
      const isExample = token.type === "code" && eligible.has(lang ?? "");
      const annotation = pending;
      pending = undefined;
      if (annotation && !isExample) {
        failures.push(`${pageName}:${annotation.line}: annotation must precede an eligible fenced example`);
      }

      if (token.type === "html" && token.raw.includes("typedmark-example")) {
        const match = /^<!-- typedmark-example: (?:artifact=([a-z][a-z0-9-]*)|(fragment|body): (\S[^\r\n]*)) -->$/.exec(token.raw.trim());
        if (!match) {
          failures.push(`${label}: invalid typedmark-example annotation`);
        } else if (match[1] && !Object.hasOwn(validators, match[1])) {
          failures.push(`${label}: unknown artifact schema ${match[1]}`);
        } else {
          pending = { kind: match[1] ? "artifact" : match[2]!, schema: match[1], line: tokenLine };
        }
      } else if (isExample && token.type === "code") {
        if (!annotation) {
          failures.push(`${label}: missing typedmark-example annotation`);
          continue;
        }
        const fence = /^ {0,3}(`{3,}|~{3,})/.exec(token.raw)?.[1];
        const closing = fence && new RegExp(`^ {0,3}${fence[0]}{${fence.length},}[ \\t]*$`, "m");
        if (!closing || !closing.test(token.raw.slice(token.raw.indexOf("\n") + 1))) {
          failures.push(`${label}: unclosed example fence`);
          continue;
        }
        const markdown = lang === "markdown" || lang === "md";
        if (annotation.kind === "body") {
          if (!markdown) failures.push(`${label}: body classification requires markdown or md`);
          continue;
        }
        if (annotation.kind === "fragment" && markdown) {
          failures.push(`${label}: fragment classification requires yaml, yml, or json`);
          continue;
        }
        try {
          // Marked's fence capture omits the content's final line break.
          // Restore it before YAML interpretation, not after scalar resolution.
          // https://github.com/markedjs/marked/blob/v18.0.5/src/rules.ts
          const document =
            lang === "json" ? JSON.parse(token.text) : markdown ? extractFrontmatter(token.text) : parseYaml(token.text + "\n", YAML_CORE_OPTIONS);
          if (annotation.kind === "artifact") {
            checked += 1;
            validateShape(validators[annotation.schema!]!, document, `${label} (${annotation.schema})`, failures);
          }
        } catch (error) {
          failures.push(`${label}: ${error instanceof Error ? error.message : String(error)}`);
        }
      } else if (token.type === "blockquote") {
        visit(token.tokens, tokenLine);
      } else if (token.type === "list") {
        let offset = 0;
        for (const item of token.items) {
          const itemOffset = token.raw.indexOf(item.raw, offset);
          visit(item.tokens, tokenLine + newlineCount(token.raw.slice(0, itemOffset)));
          offset = itemOffset + item.raw.length;
        }
      }
    }
    if (pending) {
      failures.push(`${pageName}:${pending.line}: annotation must precede an eligible fenced example`);
    }
  }

  visit(Lexer.lex(text.replace(/\r\n?/g, "\n")), 1);
  return checked;
}

function validateSpecExamples(validators: Record<string, ValidateFunction>, failures: string[]): number {
  return SPEC_PAGES.reduce((checked, pageName) => {
    const failureCount = failures.length;
    const count = validateExamples(readUtf8File(join(ROOT, pageName)), pageName, validators, failures);
    if (failureCount === failures.length) console.log(`ok spec-examples ${pageName} (${count} artifact shapes)`);
    return checked + count;
  }, 0);
}

function objectValue(value: unknown): Record<string, unknown> | null {
  return typeof value === "object" && value !== null && !Array.isArray(value) ? (value as Record<string, unknown>) : null;
}

function collectFiles(directory: string): string[] {
  const files: string[] = [];
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) files.push(...collectFiles(path));
    else files.push(path);
  }
  return files.sort();
}

function compareCodePoints(left: string, right: string): number {
  const leftPoints = Array.from(left, (char) => char.codePointAt(0)!);
  const rightPoints = Array.from(right, (char) => char.codePointAt(0)!);
  for (let index = 0; index < Math.min(leftPoints.length, rightPoints.length); index += 1) {
    if (leftPoints[index] !== rightPoints[index]) return leftPoints[index]! - rightPoints[index]!;
  }
  return leftPoints.length - rightPoints.length;
}

function compareReportResults(left: unknown, right: unknown): number {
  const leftResult = objectValue(left) ?? {};
  const rightResult = objectValue(right) ?? {};
  const keys = [
    "path",
    "rule_id",
    "code",
    "note_type",
    "field",
    "relationship",
    "heading",
    "expansion",
    "dataset",
    "view",
    "template_region",
    "drift_kind",
    "extension",
  ];
  for (const key of keys) {
    const compared = compareCodePoints(
      typeof leftResult[key] === "string" ? leftResult[key] : "",
      typeof rightResult[key] === "string" ? rightResult[key] : "",
    );
    if (compared !== 0) return compared;
  }
  return 0;
}

function validateShape(validate: ValidateFunction, document: unknown, label: string, failures: string[]): void {
  if (validate(document)) return;
  failures.push(`${label}: expected to pass shape validation`);
  for (const error of (validate.errors ?? []).slice(0, 3)) {
    failures.push(`  ${error.instancePath || "/"}: ${error.message}`);
  }
}

let requirementValidator: ValidateFunction | undefined;

function wellFormedRequirement(id: string, version: unknown): boolean {
  if (!requirementValidator) {
    // Resolve the locally loaded grammar by reference; no schema download.
    // https://ajv.js.org/api.html (getSchema)
    const ajv = new Ajv2020({ strict: false });
    ajv.addSchema(definitions);
    requirementValidator = ajv.getSchema(`${definitions.$id}#/$defs/extension_requirements`);
    if (!requirementValidator) throw new Error("extension requirement schema did not compile");
  }
  return !!requirementValidator({ [id]: version });
}

/** Collection-relative paths for which the expected report lists an `invalid_note_frontmatter` result. */
export function expectedUnparseablePaths(report: unknown): Set<string> {
  const results = objectValue(report)?.results;
  if (!Array.isArray(results)) return new Set();
  return new Set(
    results
      .map((result) => objectValue(result))
      .filter((result) => result?.code === "invalid_note_frontmatter" && typeof result.path === "string")
      .map((result) => result!.path as string),
  );
}

export function validateExpectedReportCoverage(report: unknown, collection: unknown, label: string, failures: string[]): void {
  const reportObject = objectValue(report);
  const collectionObject = objectValue(collection);
  const required = objectValue(reportObject?.required_extensions);
  const evaluated = objectValue(reportObject?.evaluated_extensions);
  if (!required || !evaluated || !collectionObject) return;
  const declarationPresent = Object.hasOwn(collectionObject, "extensions");
  const declarationObject = objectValue(collectionObject.extensions);
  // Explicit YAML tags may produce Map/Set values, not ordinary mappings.
  const rawDeclared = declarationObject && [null, Object.prototype].includes(Object.getPrototypeOf(declarationObject)) ? declarationObject : null;
  const entries = Object.entries(rawDeclared ?? {});
  const declared = Object.fromEntries(entries.filter(([id, version]) => wellFormedRequirement(id, version)));
  const malformed = declarationPresent && (!rawDeclared || Object.keys(declared).length !== entries.length);
  if (malformed && reportObject?.evaluation !== "incomplete") {
    failures.push(`${label}: malformed extensions require incomplete evaluation`);
  }

  const exactSubset = (subset: Record<string, unknown>, superset: Record<string, unknown>) =>
    Object.entries(subset).every(([id, version]) => Object.hasOwn(superset, id) && superset[id] === version);

  if (!exactSubset(required, declared) || !exactSubset(declared, required)) {
    failures.push(`${label}: required_extensions must match the collection's well-formed declared extensions`);
  }
  if (!exactSubset(evaluated, required)) {
    failures.push(`${label}: evaluated_extensions must be an exact subset of required_extensions`);
  }
  if (reportObject?.evaluation === "complete" && !exactSubset(required, evaluated)) {
    failures.push(`${label}: complete report must evaluate every required extension`);
  }
  for (const entry of Array.isArray(reportObject?.results) ? reportObject.results : []) {
    const result = objectValue(entry);
    if (!result) continue;
    const extension = result.extension;
    const rule = result.rule_id;
    if (typeof rule === "string" && !rule.includes("/")) {
      validateRuleReference(rule, label, failures);
    }
    if (typeof rule === "string" && rule.includes("/") && rule.slice(0, rule.indexOf("/")) !== extension) {
      failures.push(`${label}: qualified rule must match its extension context`);
    }
    if (result.code === "extension_violation" && (typeof extension !== "string" || !Object.hasOwn(evaluated, extension))) {
      failures.push(`${label}: extension_violation must identify an evaluated required extension`);
    }
    if (
      result.code === "unsupported_extension" &&
      (typeof extension !== "string" || !Object.hasOwn(required, extension) || Object.hasOwn(evaluated, extension))
    ) {
      failures.push(`${label}: unsupported_extension must identify a required extension not claimed as evaluated`);
    }
  }
}

function validateRuleReference(rule: string, label: string, failures: string[]): void {
  const [prefix, number] = rule.split("-");
  const prefixes: RuleRegistry["prefixes"] = ruleRegistry.prefixes;
  const allocation = prefix === undefined ? undefined : prefixes[prefix];
  if (!allocation || Number(number) < 1 || Number(number) > allocation.last || Object.hasOwn(ruleRegistry.retired, rule)) {
    failures.push(`${label}: unknown or retired built-in rule ${rule}`);
  }
}

function validateQueryCases(path: string, validators: Record<string, ValidateFunction>, failures: string[]): void {
  if (!existsSync(path)) return;
  try {
    const cases = JSON.parse(readUtf8File(path));
    const before = failures.length;
    validateShape(validators["conformance-query"]!, cases, path, failures);
    if (failures.length !== before) return;
    const names = new Set<string>();
    for (const entry of cases) {
      const label = `${path}/${entry.name}`;
      if (names.has(entry.name)) failures.push(`${path}: duplicate query case name ${entry.name}`);
      names.add(entry.name);
      for (const rule of [...entry.rules, ...(entry.expected_error ? [entry.expected_error] : [])]) validateRuleReference(rule, label, failures);
      const aliases = entry.query.select.map((column: { as: string }) => column.as).sort();
      const rows = [...(entry.expected_result?.rows ?? []), ...(entry.expected_result?.groups ?? []).flatMap((group: { rows: unknown[] }) => group.rows)];
      for (const row of rows) {
        if (JSON.stringify(Object.keys(row).sort()) !== JSON.stringify(aliases)) failures.push(`${label}: expected row columns differ from projection aliases`);
      }
    }
  } catch (error) {
    failures.push(`${path}: ${error instanceof Error ? error.message : String(error)}`);
  }
}

/** The shapes of a system that a writer case names, so a broken input does not pass for a refusal of the operation. */
function validateSystem(root: string, label: string, validators: Record<string, ValidateFunction>, failures: string[]): void {
  if (!existsSync(join(root, "typedmark.md"))) {
    failures.push(`${label}: missing typedmark.md`);
    return;
  }
  const configuration = extractFrontmatter(readUtf8File(join(root, "typedmark.md")));
  validateShape(validators.typedmark!, configuration, `${label}/typedmark.md`, failures);
  const metadataRoot = join(root, String(objectValue(configuration)?.metadata_directory ?? ".typedmark"));
  const schemaRoot = join(metadataRoot, "schemas");
  if (!existsSync(schemaRoot)) failures.push(`${label}: missing ${relative(root, schemaRoot).split(sep).join("/")}/`);
  else
    for (const path of collectFiles(schemaRoot))
      validateShape(validators["note-type"]!, extractFrontmatter(readUtf8File(path)), `${label}/${basename(path)}`, failures);
  const historyPath = join(metadataRoot, "history.md");
  if (existsSync(historyPath)) validateShape(validators.history!, extractFrontmatter(readUtf8File(historyPath)), `${label}/history.md`, failures);
}

function validateWriteCases(vectorRoot: string, validators: Record<string, ValidateFunction>, failures: string[]): void {
  const path = join(vectorRoot, "write-cases.json");
  const systems = new Set<string>();
  try {
    if (existsSync(path)) {
      const cases = JSON.parse(readUtf8File(path));
      const before = failures.length;
      validateShape(validators["conformance-write"]!, cases, path, failures);
      if (failures.length !== before) return;
      const names = new Set<string>();
      for (const entry of cases) {
        const label = `${path}/${entry.name}`;
        if (names.has(entry.name)) failures.push(`${path}: duplicate write case name ${entry.name}`);
        names.add(entry.name);
        for (const rule of [...entry.rules, ...(entry.expected_refusal ? [entry.expected_refusal] : [])]) validateRuleReference(rule, label, failures);
        const { from, to, system, systems: composed = [], kind, path: note } = entry.operation;
        for (const name of [...(kind === "update_system" ? [from, to] : []), ...(system ? [system] : []), ...composed]) systems.add(name);
        if (note !== undefined && !existsSync(join(vectorRoot, "collection", note))) failures.push(`${label}: the collection has no ${note}`);
        for (const [file, text] of Object.entries(entry.expected_files ?? {})) {
          const present = join(vectorRoot, "collection", file);
          const current = existsSync(present) ? readUtf8File(present) : null;
          if (text === current) failures.push(`${label}: ${file} is expected as it is; leave it out`);
        }
      }
    }
    const systemsRoot = join(vectorRoot, "systems");
    const present = existsSync(systemsRoot) ? readdirSync(systemsRoot) : [];
    for (const name of present) if (!systems.has(name)) failures.push(`${systemsRoot}: no write case uses ${name}`);
    for (const name of systems) validateSystem(join(systemsRoot, name), `${systemsRoot}/${name}`, validators, failures);
  } catch (error) {
    failures.push(`${path}: ${error instanceof Error ? error.message : String(error)}`);
  }
}

export function validateGoldenVectors(validators: Record<string, ValidateFunction>, failures: string[], goldenDirectory = GOLDEN_DIR): number {
  if (!existsSync(goldenDirectory)) {
    failures.push("golden fixtures: expected schema/fixtures/golden to exist");
    return 0;
  }
  const vectors = readdirSync(goldenDirectory, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
  if (vectors.length === 0) {
    failures.push("golden fixtures: expected at least one collection vector");
  }

  for (const vector of vectors) {
    const failureCount = failures.length;
    const vectorRoot = join(goldenDirectory, vector);
    const collectionRoot = join(vectorRoot, "collection");
    const reportPath = join(vectorRoot, "expected-validation-report.json");
    const typedmarkPath = join(collectionRoot, "typedmark.md");

    if (!existsSync(collectionRoot)) {
      failures.push(`golden/${vector}: missing collection/ directory`);
      continue;
    }
    if (!existsSync(reportPath)) {
      failures.push(`golden/${vector}: missing expected-validation-report.json`);
      continue;
    }
    if (!existsSync(typedmarkPath)) {
      failures.push(`golden/${vector}: missing collection/typedmark.md`);
      continue;
    }

    let report: unknown;
    let typedmark: unknown;
    try {
      report = JSON.parse(readUtf8File(reportPath));
      typedmark = extractFrontmatter(readUtf8File(typedmarkPath));
    } catch (error) {
      failures.push(`golden/${vector}: ${error instanceof Error ? error.message : String(error)}`);
      continue;
    }

    validateShape(validators["validation-report"]!, report, `golden/${vector}/expected-validation-report.json`, failures);
    validateShape(validators.typedmark!, typedmark, `golden/${vector}/collection/typedmark.md`, failures);
    validateExpectedReportCoverage(report, typedmark, `golden/${vector}`, failures);
    validateQueryCases(join(vectorRoot, "query-cases.json"), validators, failures);
    validateWriteCases(vectorRoot, validators, failures);

    const contextPath = join(vectorRoot, "vector.json");
    if (existsSync(contextPath)) {
      const label = `golden/${vector}/vector.json`;
      try {
        const context = JSON.parse(readUtf8File(contextPath));
        const before = failures.length;
        validateShape(validators["conformance-vector"]!, context, label, failures);
        if (failures.length === before) {
          const disabled: string[] = context.disabled_extensions ?? [];
          const unsupported: string[] = context.unsupported_extensions ?? [];
          const declared = objectValue(objectValue(typedmark)?.extensions) ?? {};
          const evaluated = objectValue(objectValue(report)?.evaluated_extensions) ?? {};
          for (const extension of [...disabled, ...unsupported]) {
            if (!Object.hasOwn(declared, extension)) failures.push(`${label}: ${extension} is not declared by the collection`);
            if (Object.hasOwn(evaluated, extension)) failures.push(`${label}: ${extension} cannot be expected as evaluated`);
          }
          if (disabled.some((extension) => unsupported.includes(extension))) {
            failures.push(`${label}: an extension cannot be both disabled and unsupported`);
          }
        }
      } catch (error) {
        failures.push(`${label}: ${error instanceof Error ? error.message : String(error)}`);
      }
    }

    const reportObject = objectValue(report);
    const results = Array.isArray(reportObject?.results) ? reportObject.results : [];
    const sortedResults = [...results].sort(compareReportResults);
    if (results.some((result, index) => result !== sortedResults[index])) {
      failures.push(`golden/${vector}: expected report results to use canonical order`);
    }

    const typedmarkObject = objectValue(typedmark);
    const metadataDirectory = typeof typedmarkObject?.metadata_directory === "string" ? typedmarkObject.metadata_directory : ".typedmark";
    const metadataRoot = join(collectionRoot, metadataDirectory);
    const schemaRoot = join(metadataRoot, "schemas");
    const templateRoot = join(metadataRoot, "templates");

    if (!existsSync(schemaRoot)) {
      failures.push(`golden/${vector}: missing ${metadataDirectory}/schemas/`);
      continue;
    }

    const schemaPaths = collectFiles(schemaRoot).filter((path) => extname(path) === ".md");
    if (schemaPaths.length === 0) {
      failures.push(`golden/${vector}: expected at least one note-type schema`);
    }
    for (const schemaPath of schemaPaths) {
      try {
        const schema = extractFrontmatter(readUtf8File(schemaPath));
        validateShape(validators["note-type"]!, schema, `golden/${vector}/${basename(schemaPath)}`, failures);
        const schemaObject = objectValue(schema);
        const noteType = schemaObject && !Object.hasOwn(schemaObject, "note_type") ? basename(schemaPath, ".md") : schemaObject?.note_type;
        if (typeof noteType === "string" && basename(schemaPath, ".md") !== noteType) {
          failures.push(`golden/${vector}: schema basename does not match note_type ${noteType}`);
        }
        if (schemaObject?.abstract !== true && typeof noteType === "string") {
          const templateObject = objectValue(schemaObject.template);
          const templateFile = templateObject?.file;
          if (typeof templateFile === "string" && !existsSync(join(templateRoot, ...templateFile.split("/")))) {
            failures.push(`golden/${vector}: missing template ${templateFile}`);
          }
        }
      } catch (error) {
        failures.push(`golden/${vector}/${basename(schemaPath)}: ${error instanceof Error ? error.message : String(error)}`);
      }
    }

    const propertySetRoot = join(metadataRoot, "property-sets");
    if (existsSync(propertySetRoot)) {
      for (const propertySetPath of collectFiles(propertySetRoot).filter((path) => extname(path) === ".md")) {
        try {
          const propertySet = extractFrontmatter(readUtf8File(propertySetPath));
          validateShape(validators["property-set"]!, propertySet, `golden/${vector}/${basename(propertySetPath)}`, failures);
        } catch (error) {
          failures.push(`golden/${vector}/${basename(propertySetPath)}: ${error instanceof Error ? error.message : String(error)}`);
        }
      }
    }

    const automationRoot = join(metadataRoot, "automations");
    if (existsSync(automationRoot)) {
      for (const automationPath of collectFiles(automationRoot).filter((path) => extname(path) === ".md")) {
        try {
          const automation = extractFrontmatter(readUtf8File(automationPath));
          validateShape(validators.automation!, automation, `golden/${vector}/${basename(automationPath)}`, failures);
          const automationObject = objectValue(automation);
          const automationId = automationObject?.automation;
          if (typeof automationId === "string" && basename(automationPath, ".md") !== automationId) {
            failures.push(`golden/${vector}: automation basename does not match automation ${automationId}`);
          }
        } catch (error) {
          failures.push(`golden/${vector}/${basename(automationPath)}: ${error instanceof Error ? error.message : String(error)}`);
        }
      }
    }

    const viewRoot = join(metadataRoot, "views");
    if (existsSync(viewRoot)) {
      for (const viewPath of collectFiles(viewRoot).filter((path) => extname(path) === ".md")) {
        try {
          const view = extractFrontmatter(readUtf8File(viewPath));
          validateShape(validators.view!, view, `golden/${vector}/${basename(viewPath)}`, failures);
          const viewObject = objectValue(view);
          const viewId = viewObject?.view;
          if (typeof viewId === "string" && basename(viewPath, ".md") !== viewId) {
            failures.push(`golden/${vector}: view basename does not match view ${viewId}`);
          }
        } catch (error) {
          failures.push(`golden/${vector}/${basename(viewPath)}: ${error instanceof Error ? error.message : String(error)}`);
        }
      }
    }

    const datasetRoot = join(metadataRoot, "datasets");
    if (existsSync(datasetRoot)) {
      for (const datasetPath of collectFiles(datasetRoot).filter((path) => extname(path) === ".md")) {
        try {
          const dataset = extractFrontmatter(readUtf8File(datasetPath));
          validateShape(validators.dataset!, dataset, `golden/${vector}/${basename(datasetPath)}`, failures);
          const datasetId = objectValue(dataset)?.dataset;
          if (typeof datasetId === "string" && basename(datasetPath, ".md") !== datasetId) {
            failures.push(`golden/${vector}: dataset basename does not match dataset ${datasetId}`);
          }
        } catch (error) {
          failures.push(`golden/${vector}/${basename(datasetPath)}: ${error instanceof Error ? error.message : String(error)}`);
        }
      }
    }

    const translationRoot = join(metadataRoot, "translations");
    if (existsSync(translationRoot)) {
      for (const translationPath of collectFiles(translationRoot).filter((path) => extname(path) === ".md")) {
        try {
          const translation = extractFrontmatter(readUtf8File(translationPath));
          validateShape(validators.translation!, translation, `golden/${vector}/${basename(translationPath)}`, failures);
        } catch (error) {
          failures.push(`golden/${vector}/${basename(translationPath)}: ${error instanceof Error ? error.message : String(error)}`);
        }
      }
    }

    const historyPath = join(metadataRoot, "history.md");
    if (existsSync(historyPath)) {
      try {
        const history = extractFrontmatter(readUtf8File(historyPath));
        validateShape(validators.history!, history, `golden/${vector}/history.md`, failures);
      } catch (error) {
        failures.push(`golden/${vector}/history.md: ${error instanceof Error ? error.message : String(error)}`);
      }
    }

    // A note may have unparseable frontmatter only when the expected report says so (MN-118).
    const unparseable = expectedUnparseablePaths(report);
    for (const markdownPath of collectFiles(collectionRoot).filter((path) => extname(path) === ".md")) {
      try {
        extractFrontmatter(readUtf8File(markdownPath), false);
      } catch (error) {
        if (unparseable.has(relative(collectionRoot, markdownPath).split(sep).join("/"))) continue;
        failures.push(`golden/${vector}/${basename(markdownPath)}: ${error instanceof Error ? error.message : String(error)}`);
      }
    }

    if (failures.length === failureCount) console.log(`ok golden/${vector}`);
  }
  return vectors.length;
}

function main(): number {
  const validators = buildValidators();
  const failures: string[] = [];
  let checked = 0;

  const buckets: Array<[string, boolean]> = [
    ["valid", true],
    ["invalid-shape", false],
    ["invalid-semantic", true],
  ];

  for (const [bucket, mustPass] of buckets) {
    const dir = join(FIXTURE_DIR, bucket);
    for (const fixture of readdirSync(dir).sort()) {
      const isJson = fixture.endsWith(".json");
      if ((!fixture.endsWith(".md") && !isJson) || fixture === "README.md") continue;
      checked += 1;
      const text = readUtf8File(join(dir, fixture));
      const document = isJson ? JSON.parse(text) : extractFrontmatter(text);
      const validate = validatorFor(validators, fixture);
      const passed = validate(document);
      if (passed !== mustPass) {
        const expectation = mustPass ? "pass" : "fail";
        failures.push(`${bucket}/${fixture}: expected to ${expectation} shape validation`);
        for (const error of (validate.errors ?? []).slice(0, 3)) {
          failures.push(`  ${error.instancePath || "/"}: ${error.message}`);
        }
      } else {
        console.log(`ok ${bucket}/${fixture}`);
      }
    }
  }

  checked += validateSpecExamples(validators, failures);
  checked += validateGoldenVectors(validators, failures);

  if (failures.length > 0) {
    console.log();
    console.log(failures.join("\n"));
    console.log(`\nexpectations violated across ${checked} fixtures`);
    return 1;
  }
  console.log(`\nall ${checked} fixtures behaved as expected`);
  return 0;
}

if (import.meta.main) process.exit(main());
