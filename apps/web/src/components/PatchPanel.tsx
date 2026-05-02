"use client";

import type { PatchOperation, PatchResult } from "@fixma/shared-types";

export interface PatchHistoryEntry {
  id: string;
  label: string;
  op: PatchOperation;
  result: PatchResult;
}

interface Props {
  history: PatchHistoryEntry[];
}

export function PatchPanel({ history }: Props): React.ReactElement {
  return (
    <div className="grid h-full grid-cols-[280px_1fr]">
      <div className="border-r border-editor-border overflow-auto">
        <div className="px-3 py-2 text-[10px] uppercase tracking-wide text-editor-muted">
          Patch history
        </div>
        {history.length === 0 ? (
          <div className="px-3 pb-3 text-[11px] text-editor-muted">
            Applied patches will appear here.
          </div>
        ) : (
          <ul>
            {history.map((entry) => (
              <li
                key={entry.id}
                className="border-t border-editor-border px-3 py-2 text-[11px]"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-editor-ink">
                    {entry.label}
                  </span>
                  <ConfidenceTag op={entry.op} />
                </div>
                <div className="mt-0.5 text-editor-muted">
                  {entry.result.file}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="overflow-auto">
        <div className="px-3 py-2 text-[10px] uppercase tracking-wide text-editor-muted">
          Diff
        </div>
        <pre className="px-3 pb-3 font-mono text-[11px] leading-snug">
          {history[0]?.result.diff ? (
            <DiffView diff={history[0].result.diff} />
          ) : (
            <span className="text-editor-muted">
              Apply a patch to see its diff here.
            </span>
          )}
        </pre>
      </div>
    </div>
  );
}

function ConfidenceTag({ op }: { op: PatchOperation }): React.ReactElement {
  const tone =
    op.confidence === "safe"
      ? "text-editor-ok"
      : op.confidence === "needs-review"
        ? "text-editor-warn"
        : "text-editor-muted";
  return (
    <span className={`text-[10px] uppercase ${tone}`}>{op.confidence}</span>
  );
}

function DiffView({ diff }: { diff: string }): React.ReactElement {
  return (
    <>
      {diff.split("\n").map((line, i) => {
        const cls = line.startsWith("+++")
          ? "text-editor-muted"
          : line.startsWith("---")
            ? "text-editor-muted"
            : line.startsWith("+")
              ? "text-editor-ok"
              : line.startsWith("-")
                ? "text-editor-warn"
                : "text-editor-ink";
        return (
          <span key={i} className={cls}>
            {line}
            {"\n"}
          </span>
        );
      })}
    </>
  );
}
