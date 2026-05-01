"use client";

import type { ProjectProfile } from "@fixma/shared-types";

interface Props {
  profile: ProjectProfile | null;
  error: string | null;
}

function Row({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}): React.ReactElement {
  return (
    <div className="flex items-baseline justify-between gap-3 py-1 text-xs">
      <span className="text-editor-muted">{label}</span>
      <span className="text-right font-mono text-[11px] text-editor-ink">
        {value}
      </span>
    </div>
  );
}

export function LeftPanel({ profile, error }: Props): React.ReactElement {
  return (
    <div className="p-4">
      <h2 className="text-xs uppercase tracking-wide text-editor-muted">
        Project
      </h2>

      {error ? (
        <div className="mt-3 rounded border border-editor-border bg-editor-panel2 p-3 text-xs text-editor-warn">
          Companion server not reachable.
          <div className="mt-2 font-mono text-[11px] text-editor-muted">
            {error}
          </div>
          <div className="mt-2 text-editor-muted">
            Run <span className="text-editor-ink">pnpm server</span> in another
            terminal.
          </div>
        </div>
      ) : !profile ? (
        <div className="mt-3 text-xs text-editor-muted">Scanning…</div>
      ) : (
        <div className="mt-3 space-y-1">
          <Row label="framework" value={profile.framework} />
          {profile.router ? (
            <Row label="router" value={profile.router} />
          ) : null}
          <Row label="language" value={profile.language} />
          <Row label="tailwind" value={profile.styling.tailwind ? "yes" : "no"} />
          <Row
            label="css vars"
            value={profile.styling.cssVariables ? "yes" : "no"}
          />
          <Row label="cva" value={profile.styling.cva ? "yes" : "no"} />
          {profile.recipe ? (
            <Row label="recipe" value={profile.recipe} />
          ) : null}
        </div>
      )}

      <h2 className="mt-6 text-xs uppercase tracking-wide text-editor-muted">
        Paths
      </h2>
      {profile ? (
        <div className="mt-3 space-y-1">
          {Object.entries(profile.paths).map(([k, v]) =>
            v ? <Row key={k} label={k} value={v} /> : null
          )}
        </div>
      ) : null}

      <h2 className="mt-6 text-xs uppercase tracking-wide text-editor-muted">
        How to use
      </h2>
      <ol className="mt-3 list-decimal space-y-1 pl-4 text-xs text-editor-muted">
        <li>Hover the preview to see source locations.</li>
        <li>Click an element to select it.</li>
        <li>Edit a Tailwind class in the inspector.</li>
        <li>Preview the diff, then apply.</li>
      </ol>
    </div>
  );
}
