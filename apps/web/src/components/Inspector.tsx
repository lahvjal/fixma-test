"use client";

import { useEffect, useMemo, useState } from "react";
import type {
  PatchOperation,
  PatchResult,
  SelectedElement,
} from "@fixma/shared-types";
import {
  groupClasses,
  parseClass,
} from "@fixma/tailwind-intelligence";
import { applyPatch, previewPatch } from "@/lib/api";
import type { PatchHistoryEntry } from "./PatchPanel";

interface Props {
  selected: SelectedElement | null;
  onPatchLogged: (entry: PatchHistoryEntry) => void;
  onSelectionRefreshed: (next: SelectedElement) => void;
}

export function Inspector({
  selected,
  onPatchLogged,
  onSelectionRefreshed,
}: Props): React.ReactElement {
  const [busy, setBusy] = useState(false);
  const [diff, setDiff] = useState<PatchResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<{ from: string; to: string } | null>(
    null
  );
  const [addValue, setAddValue] = useState("");

  // Reset transient state when the selected element changes.
  useEffect(() => {
    setDiff(null);
    setError(null);
    setEditing(null);
    setAddValue("");
  }, [selected?.fixmaId]);

  const groups = useMemo(
    () => (selected ? groupClasses(selected.className) : []),
    [selected]
  );

  if (!selected) {
    return (
      <div className="p-4 text-xs text-editor-muted">
        Click an element in the preview to inspect it.
        <div className="mt-3 text-editor-muted">
          AI guides. Fixma patches.
        </div>
      </div>
    );
  }

  async function runOp(op: PatchOperation, label: string) {
    setBusy(true);
    setError(null);
    try {
      const preview = await previewPatch(op);
      setDiff(preview);
      if (!preview.ok) {
        setError(preview.error ?? "Preview failed");
        setBusy(false);
        return;
      }
      const applied = await applyPatch(op);
      if (!applied.ok) {
        setError(applied.error ?? "Apply failed");
        setBusy(false);
        return;
      }
      onPatchLogged({
        id: `${Date.now()}`,
        label,
        op,
        result: applied,
      });

      // Re-fetch the element's className from the saved file by
      // refreshing the selection state. The simplest path: optimistically
      // mutate the selected element in memory.
      if (selected) {
        const nextClassName = applied.after
          ? deriveNewClassName(selected.className, op)
          : selected.className;
        onSelectionRefreshed({ ...selected, className: nextClassName });
      }
      setEditing(null);
      setAddValue("");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  function onReplace() {
    if (!editing || !selected) return;
    const op: PatchOperation = {
      operation: "replaceTailwindClass",
      file: selected.file,
      line: selected.line,
      column: selected.column,
      from: editing.from,
      to: editing.to,
      scope: "selected-element",
      confidence: confidenceFor(editing.from, editing.to),
    };
    runOp(op, `${editing.from} → ${editing.to}`);
  }

  function onRemove(className: string) {
    if (!selected) return;
    const op: PatchOperation = {
      operation: "removeTailwindClass",
      file: selected.file,
      line: selected.line,
      column: selected.column,
      className,
      scope: "selected-element",
      confidence: "safe",
    };
    runOp(op, `remove ${className}`);
  }

  function onAdd() {
    if (!selected || !addValue.trim()) return;
    const className = addValue.trim();
    const op: PatchOperation = {
      operation: "addTailwindClass",
      file: selected.file,
      line: selected.line,
      column: selected.column,
      className,
      scope: "selected-element",
      confidence: "safe",
    };
    runOp(op, `add ${className}`);
  }

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-editor-border p-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xs uppercase tracking-wide text-editor-muted">
            Selected
          </h2>
          <span className="rounded bg-editor-panel2 px-2 py-0.5 text-[10px] uppercase text-editor-muted">
            {selected.tag}
          </span>
        </div>
        <div className="mt-2 font-mono text-[11px] text-editor-ink">
          {selected.file}:{selected.line}
        </div>
        <div className="mt-1 break-all font-mono text-[11px] text-editor-muted">
          {selected.className || <em>(no className)</em>}
        </div>
      </div>

      <div className="flex-1 overflow-auto p-4">
        <h3 className="mb-2 text-xs uppercase tracking-wide text-editor-muted">
          Classes by family
        </h3>
        <ul className="space-y-1">
          {groups.map((g) => (
            <li
              key={g.family}
              className="rounded border border-editor-border bg-editor-panel2 px-2 py-1.5"
            >
              <div className="flex items-center justify-between gap-2 text-[11px]">
                <span className="text-editor-muted">{g.family}</span>
                {g.variants.length > 0 ? (
                  <span className="rounded bg-editor-bg px-1 text-[10px] text-editor-muted">
                    {g.variants.join(":")}
                  </span>
                ) : null}
              </div>
              <div className="mt-1 flex flex-wrap gap-1">
                {g.classes.map((c) => (
                  <ClassChip
                    key={c}
                    raw={c}
                    onEdit={() =>
                      setEditing({
                        from: c,
                        to: c,
                      })
                    }
                    onRemove={() => onRemove(c)}
                  />
                ))}
              </div>
              {editing && g.classes.includes(editing.from) ? (
                <div className="mt-2 flex gap-2">
                  <input
                    autoFocus
                    value={editing.to}
                    onChange={(e) =>
                      setEditing({ from: editing.from, to: e.target.value })
                    }
                    onKeyDown={(e) => {
                      if (e.key === "Enter") onReplace();
                      if (e.key === "Escape") setEditing(null);
                    }}
                    className="flex-1 rounded border border-editor-border bg-editor-bg px-2 py-1 font-mono text-[11px] text-editor-ink"
                  />
                  <button
                    disabled={busy || editing.to === editing.from}
                    onClick={onReplace}
                    className="rounded border border-editor-accent px-2 py-1 text-[11px] text-editor-accent disabled:opacity-40"
                  >
                    Apply
                  </button>
                </div>
              ) : null}
            </li>
          ))}
        </ul>

        <div className="mt-4">
          <h3 className="mb-2 text-xs uppercase tracking-wide text-editor-muted">
            Add class
          </h3>
          <div className="flex gap-2">
            <input
              value={addValue}
              onChange={(e) => setAddValue(e.target.value)}
              placeholder="e.g. md:py-32"
              onKeyDown={(e) => {
                if (e.key === "Enter") onAdd();
              }}
              className="flex-1 rounded border border-editor-border bg-editor-bg px-2 py-1 font-mono text-[11px] text-editor-ink"
            />
            <button
              disabled={busy || !addValue.trim()}
              onClick={onAdd}
              className="rounded border border-editor-accent px-2 py-1 text-[11px] text-editor-accent disabled:opacity-40"
            >
              Add
            </button>
          </div>
          <p className="mt-2 text-[11px] text-editor-muted">
            Conflicting classes in the same family are removed automatically.
          </p>
        </div>

        {error ? (
          <div className="mt-4 rounded border border-editor-warn/40 bg-editor-warn/10 p-2 text-[11px] text-editor-warn">
            {error}
          </div>
        ) : null}

        {diff && diff.ok ? (
          <div className="mt-4 rounded border border-editor-ok/40 bg-editor-ok/10 p-2 text-[11px] text-editor-ok">
            Patched {diff.file}.
          </div>
        ) : null}
      </div>
    </div>
  );
}

function ClassChip({
  raw,
  onEdit,
  onRemove,
}: {
  raw: string;
  onEdit: () => void;
  onRemove: () => void;
}): React.ReactElement {
  return (
    <span className="inline-flex items-center gap-1 rounded bg-editor-bg px-1.5 py-0.5 font-mono text-[11px]">
      <button
        className="text-editor-ink hover:text-editor-accent"
        onClick={onEdit}
      >
        {raw}
      </button>
      <button
        className="text-editor-muted hover:text-editor-warn"
        onClick={onRemove}
        title="Remove"
      >
        ×
      </button>
    </span>
  );
}

// Locally compute what the className will look like after the patch so
// the inspector updates without a round-trip read of the file. The
// server is still the source of truth — this is a UX optimization.
function deriveNewClassName(current: string, op: PatchOperation): string {
  if (op.operation === "replaceTailwindClass") {
    return current
      .split(/(\s+)/)
      .map((tok) => (tok === op.from ? op.to : tok))
      .join("");
  }
  if (op.operation === "removeTailwindClass") {
    const parts = current.split(/(\s+)/);
    const idx = parts.indexOf(op.className);
    if (idx === -1) return current;
    if (idx + 1 < parts.length && /\s+/.test(parts[idx + 1] ?? "")) {
      parts.splice(idx, 2);
    } else if (idx > 0 && /\s+/.test(parts[idx - 1] ?? "")) {
      parts.splice(idx - 1, 2);
    } else {
      parts.splice(idx, 1);
    }
    return parts.join("");
  }
  if (op.operation === "addTailwindClass") {
    const trimmed = current.trim();
    if (!trimmed) return op.className;
    return `${current}${current.endsWith(" ") ? "" : " "}${op.className}`;
  }
  return current;
}

// Tiny SafetyEngine stub: replacing across families is "needs-review",
// replacing within the same family is "safe".
function confidenceFor(from: string, to: string): "safe" | "needs-review" {
  return parseClass(from).family === parseClass(to).family
    ? "safe"
    : "needs-review";
}
