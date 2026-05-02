import { promises as fs } from "node:fs";
import path from "node:path";
import { parse } from "@babel/parser";
import _traverseModule from "@babel/traverse";
import * as t from "@babel/types";
import {
  applyClassEdit,
  type ClassEditOp,
} from "@fixma/tailwind-intelligence";
import type {
  AddTailwindClassOp,
  PatchOperation,
  PatchResult,
  RemoveTailwindClassOp,
  ReplaceTailwindClassOp,
} from "@fixma/shared-types";

// @babel/traverse ships a CJS default that we have to unwrap under
// "module": "ESNext".
const traverse = (
  (_traverseModule as unknown as { default?: typeof _traverseModule })
    .default ?? _traverseModule
) as typeof _traverseModule;

// Locate the JSXOpeningElement at a given 1-based line/column. The
// babel-plugin-fixma stamps these coordinates onto data-fixma-line /
// data-fixma-column, so the editor can hand them straight back to us.
function findJsxOpeningAt(
  ast: t.File,
  line: number,
  column: number
): t.JSXOpeningElement | null {
  let match: t.JSXOpeningElement | null = null;
  traverse(ast, {
    JSXOpeningElement(p) {
      const loc = p.node.loc;
      if (!loc) return;
      // babel-plugin-fixma stored column as `loc.start.column + 1`.
      if (loc.start.line === line && loc.start.column + 1 === column) {
        match = p.node;
        p.stop();
      }
    },
  });
  return match;
}

// Find a `className="..."` (or `class="..."`) attribute on an opening
// element. Returns null if className is dynamic — those edits are not
// "safe" in the SafetyEngine sense.
function findClassNameAttr(
  opening: t.JSXOpeningElement
): { attr: t.JSXAttribute; value: t.StringLiteral } | null {
  for (const attr of opening.attributes) {
    if (!t.isJSXAttribute(attr)) continue;
    const name = attr.name;
    if (!t.isJSXIdentifier(name)) continue;
    if (name.name !== "className" && name.name !== "class") continue;
    if (!attr.value || !t.isStringLiteral(attr.value)) {
      // Dynamic className (JSXExpressionContainer, cn(...) etc.) —
      // out of scope for the MVP.
      return null;
    }
    return { attr, value: attr.value };
  }
  return null;
}

interface ParsedSource {
  ast: t.File;
  source: string;
}

async function readAndParse(file: string): Promise<ParsedSource> {
  const source = await fs.readFile(file, "utf8");
  const ext = path.extname(file).toLowerCase();
  const isTs = ext === ".ts" || ext === ".tsx";
  const ast = parse(source, {
    sourceType: "module",
    sourceFilename: file,
    plugins: [
      "jsx",
      ...(isTs ? (["typescript"] as const) : []),
      "decorators-legacy",
      "classProperties",
      "topLevelAwait",
      "importMeta",
    ],
  });
  return { ast, source };
}

// Splice a string literal's value back into the original source while
// preserving everything around it. This is the "format-preserving"
// rule from product-principle 3 — we don't pretty-print the file.
function rewriteStringLiteral(
  source: string,
  literal: t.StringLiteral,
  newValue: string
): string {
  const { start, end } = literal;
  if (start == null || end == null) {
    throw new Error("string literal missing source range");
  }
  // Preserve the original quote character (single vs. double).
  const original = source.slice(start, end);
  const quote = original[0] === "'" ? "'" : '"';
  const escaped = newValue
    .replace(/\\/g, "\\\\")
    .replace(new RegExp(quote, "g"), `\\${quote}`);
  return source.slice(0, start) + quote + escaped + quote + source.slice(end);
}

function buildDiff(file: string, before: string, after: string): string {
  if (before === after) return "";
  const beforeLines = before.split("\n");
  const afterLines = after.split("\n");
  // Minimal hunk-style diff. Good enough to render in the editor —
  // the companion server is not trying to be `git diff`.
  const lines: string[] = [`--- a/${file}`, `+++ b/${file}`];
  const max = Math.max(beforeLines.length, afterLines.length);
  for (let i = 0; i < max; i++) {
    const a = beforeLines[i];
    const b = afterLines[i];
    if (a === b) continue;
    if (a !== undefined) lines.push(`-${a}`);
    if (b !== undefined) lines.push(`+${b}`);
  }
  return lines.join("\n");
}

interface ApplyOptions {
  projectRoot: string;
  // When true, compute the patch but don't write it to disk. The editor
  // uses this for the "Preview" step before the user commits.
  dryRun?: boolean;
}

async function applyClassPatch(
  op: ReplaceTailwindClassOp | AddTailwindClassOp | RemoveTailwindClassOp,
  options: ApplyOptions
): Promise<PatchResult> {
  const file = path.resolve(options.projectRoot, op.file);

  // Safety: never let a patch escape the project root. Fixma is local
  // tooling but the companion server speaks over a socket; treat
  // every input as untrusted.
  const rel = path.relative(options.projectRoot, file);
  if (rel.startsWith("..") || path.isAbsolute(rel)) {
    return {
      ok: false,
      file: op.file,
      before: "",
      after: "",
      diff: "",
      error: "patch target is outside the project root",
    };
  }

  let parsed: ParsedSource;
  try {
    parsed = await readAndParse(file);
  } catch (err) {
    return {
      ok: false,
      file: op.file,
      before: "",
      after: "",
      diff: "",
      error: `failed to parse ${op.file}: ${(err as Error).message}`,
    };
  }

  const opening = findJsxOpeningAt(parsed.ast, op.line, op.column);
  if (!opening) {
    return {
      ok: false,
      file: op.file,
      before: parsed.source,
      after: parsed.source,
      diff: "",
      error: `no JSX element at ${op.file}:${op.line}:${op.column}`,
    };
  }

  const found = findClassNameAttr(opening);
  if (!found) {
    return {
      ok: false,
      file: op.file,
      before: parsed.source,
      after: parsed.source,
      diff: "",
      error:
        "className is dynamic or missing — this edit needs review before Fixma can patch it",
    };
  }

  const editOp: ClassEditOp =
    op.operation === "replaceTailwindClass"
      ? { kind: "replace", from: op.from, to: op.to }
      : op.operation === "addTailwindClass"
        ? { kind: "add", className: op.className }
        : { kind: "remove", className: op.className };

  const editResult = applyClassEdit(found.value.value, editOp);
  if (!editResult.ok) {
    return {
      ok: false,
      file: op.file,
      before: parsed.source,
      after: parsed.source,
      diff: "",
      error: editResult.error,
    };
  }

  const after = rewriteStringLiteral(
    parsed.source,
    found.value,
    editResult.classes
  );
  const diff = buildDiff(op.file, parsed.source, after);

  if (!options.dryRun && parsed.source !== after) {
    await fs.writeFile(file, after, "utf8");
  }

  return {
    ok: true,
    file: op.file,
    before: parsed.source,
    after,
    diff,
  };
}

export async function applyPatch(
  op: PatchOperation,
  options: ApplyOptions
): Promise<PatchResult> {
  switch (op.operation) {
    case "replaceTailwindClass":
    case "addTailwindClass":
    case "removeTailwindClass":
      return applyClassPatch(op, options);
    default: {
      const _never: never = op;
      void _never;
      return {
        ok: false,
        file: "",
        before: "",
        after: "",
        diff: "",
        error: `unsupported operation`,
      };
    }
  }
}

export async function previewPatch(
  op: PatchOperation,
  options: ApplyOptions
): Promise<PatchResult> {
  return applyPatch(op, { ...options, dryRun: true });
}
