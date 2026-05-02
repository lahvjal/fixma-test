// Tiny Tailwind intelligence layer for the Fixma MVP.
//
// This is intentionally not a full Tailwind parser. It does the four
// things the Phase 0–4 editor needs:
//   1. Tokenize a className string into ordered tokens, preserving
//      whitespace so format-preserving rewrites work cleanly.
//   2. Group tokens by Tailwind "property family" (padding, margin,
//      font-size, ...) including responsive/state prefixes, so the
//      inspector can show a single control per family.
//   3. Detect conflicts when adding a class — `py-32` should evict
//      `py-20` automatically.
//   4. Apply replace/add/remove edits while preserving original
//      ordering and whitespace where possible.

export type Variant = string; // e.g. "md", "hover", "dark"

export interface ParsedClass {
  raw: string; // original token, e.g. "md:hover:py-20"
  variants: Variant[]; // ["md", "hover"]
  base: string; // "py-20"
  // The "family" key — every class that could conflict with this one
  // shares this key. Includes variants so `md:py-20` doesn't conflict
  // with `py-20`.
  family: string;
}

const FAMILY_PREFIXES: Array<{ match: RegExp; family: string }> = [
  // Spacing
  { match: /^-?p-/, family: "padding" },
  { match: /^-?px-/, family: "padding-x" },
  { match: /^-?py-/, family: "padding-y" },
  { match: /^-?pt-/, family: "padding-top" },
  { match: /^-?pr-/, family: "padding-right" },
  { match: /^-?pb-/, family: "padding-bottom" },
  { match: /^-?pl-/, family: "padding-left" },
  { match: /^-?m-/, family: "margin" },
  { match: /^-?mx-/, family: "margin-x" },
  { match: /^-?my-/, family: "margin-y" },
  { match: /^-?mt-/, family: "margin-top" },
  { match: /^-?mr-/, family: "margin-right" },
  { match: /^-?mb-/, family: "margin-bottom" },
  { match: /^-?ml-/, family: "margin-left" },
  { match: /^gap-/, family: "gap" },
  { match: /^gap-x-/, family: "gap-x" },
  { match: /^gap-y-/, family: "gap-y" },
  // Sizing
  { match: /^w-/, family: "width" },
  { match: /^min-w-/, family: "min-width" },
  { match: /^max-w-/, family: "max-width" },
  { match: /^h-/, family: "height" },
  { match: /^min-h-/, family: "min-height" },
  { match: /^max-h-/, family: "max-height" },
  // Typography
  { match: /^text-(xs|sm|base|lg|xl|\dxl)$/, family: "font-size" },
  { match: /^font-(thin|extralight|light|normal|medium|semibold|bold|extrabold|black)$/, family: "font-weight" },
  { match: /^leading-/, family: "line-height" },
  { match: /^tracking-/, family: "letter-spacing" },
  // Colors (text-* not matching font-size, bg-*, border-*)
  { match: /^text-/, family: "text-color" },
  { match: /^bg-/, family: "background-color" },
  { match: /^border-(?:[a-z]+(?:-\d+)?|\d+)$/, family: "border-color-or-width" },
  // Borders
  { match: /^rounded(?:-|$)/, family: "border-radius" },
  { match: /^shadow(?:-|$)/, family: "box-shadow" },
  { match: /^opacity-/, family: "opacity" },
  // Layout
  { match: /^(block|inline-block|inline|flex|inline-flex|grid|inline-grid|hidden|table|contents)$/, family: "display" },
  { match: /^flex-(row|col)(-reverse)?$/, family: "flex-direction" },
  { match: /^items-/, family: "align-items" },
  { match: /^justify-/, family: "justify-content" },
  { match: /^grid-cols-/, family: "grid-template-columns" },
  { match: /^grid-rows-/, family: "grid-template-rows" },
];

function familyOf(base: string): string {
  for (const entry of FAMILY_PREFIXES) {
    if (entry.match.test(base)) return entry.family;
  }
  // Fallback: classes we don't recognize get their own family keyed by
  // base, which means add/remove still works but conflicts won't.
  return `unknown:${base}`;
}

export function parseClass(raw: string): ParsedClass {
  // Strip an optional "!" important prefix.
  const trimmed = raw.startsWith("!") ? raw.slice(1) : raw;
  const segments = trimmed.split(":");
  const base = segments[segments.length - 1] ?? "";
  const variants = segments.slice(0, -1);
  const family = familyOf(base);
  return {
    raw,
    variants,
    base,
    family: variants.length ? `${variants.join(":")}::${family}` : family,
  };
}

export interface ClassListToken {
  kind: "class" | "space";
  text: string;
}

// Tokenize while preserving whitespace runs as their own tokens so we
// can stitch the string back together without normalizing spacing.
export function tokenize(input: string): ClassListToken[] {
  const tokens: ClassListToken[] = [];
  let i = 0;
  while (i < input.length) {
    const isSpace = /\s/.test(input[i]!);
    const start = i;
    while (i < input.length && /\s/.test(input[i]!) === isSpace) i++;
    tokens.push({
      kind: isSpace ? "space" : "class",
      text: input.slice(start, i),
    });
  }
  return tokens;
}

export function serialize(tokens: ClassListToken[]): string {
  return tokens.map((t) => t.text).join("");
}

export type ClassEditOp =
  | { kind: "replace"; from: string; to: string }
  | { kind: "add"; className: string }
  | { kind: "remove"; className: string };

export type ClassEditResult =
  | { ok: true; classes: string }
  | { ok: false; error: string };

export function applyClassEdit(
  source: string,
  op: ClassEditOp
): ClassEditResult {
  const tokens = tokenize(source);

  if (op.kind === "replace") {
    let replaced = false;
    for (const tok of tokens) {
      if (tok.kind === "class" && tok.text === op.from) {
        tok.text = op.to;
        replaced = true;
        break;
      }
    }
    if (!replaced) {
      return {
        ok: false,
        error: `class "${op.from}" not found in className`,
      };
    }
    return { ok: true, classes: serialize(tokens) };
  }

  if (op.kind === "remove") {
    const idx = tokens.findIndex(
      (tok) => tok.kind === "class" && tok.text === op.className
    );
    if (idx === -1) {
      return {
        ok: false,
        error: `class "${op.className}" not found in className`,
      };
    }
    // Drop the class plus an adjacent whitespace token to avoid a
    // double space — preferring trailing space, then leading.
    if (idx + 1 < tokens.length && tokens[idx + 1]!.kind === "space") {
      tokens.splice(idx, 2);
    } else if (idx > 0 && tokens[idx - 1]!.kind === "space") {
      tokens.splice(idx - 1, 2);
    } else {
      tokens.splice(idx, 1);
    }
    return { ok: true, classes: serialize(tokens) };
  }

  // op.kind === "add"
  const incoming = parseClass(op.className);

  // Evict any existing classes that share the new class's family —
  // this keeps the className from accumulating dead conflicts every
  // time the user nudges padding.
  for (let i = tokens.length - 1; i >= 0; i--) {
    const tok = tokens[i]!;
    if (tok.kind !== "class") continue;
    const existing = parseClass(tok.text);
    if (existing.family === incoming.family && existing.raw !== op.className) {
      // Drop with adjacent whitespace, same logic as remove.
      if (i + 1 < tokens.length && tokens[i + 1]!.kind === "space") {
        tokens.splice(i, 2);
      } else if (i > 0 && tokens[i - 1]!.kind === "space") {
        tokens.splice(i - 1, 2);
      } else {
        tokens.splice(i, 1);
      }
    }
  }

  // If the exact class is already present, we're done.
  if (
    tokens.some((tok) => tok.kind === "class" && tok.text === op.className)
  ) {
    return { ok: true, classes: serialize(tokens) };
  }

  // Append. Prefix with a single space if the existing string isn't
  // empty and doesn't already end with whitespace.
  const last = tokens[tokens.length - 1];
  if (tokens.length > 0 && last && last.kind !== "space") {
    tokens.push({ kind: "space", text: " " });
  }
  tokens.push({ kind: "class", text: op.className });

  return { ok: true, classes: serialize(tokens) };
}

// Group classes by family for the inspector. Variants are kept
// separate so the editor can show "base", "md:", "hover:" rows.
export interface ClassGroup {
  family: string;
  variants: string[];
  classes: string[];
}

export function groupClasses(source: string): ClassGroup[] {
  const groups = new Map<string, ClassGroup>();
  for (const tok of tokenize(source)) {
    if (tok.kind !== "class") continue;
    const parsed = parseClass(tok.text);
    const existing = groups.get(parsed.family);
    if (existing) {
      existing.classes.push(parsed.raw);
    } else {
      groups.set(parsed.family, {
        family: parsed.family,
        variants: parsed.variants,
        classes: [parsed.raw],
      });
    }
  }
  return [...groups.values()];
}
