"use client";

import { useCallback, useEffect, useState } from "react";
import type { ProjectProfile, SelectedElement } from "@fixma/shared-types";
import { fetchProfile } from "@/lib/api";
import { LeftPanel } from "./LeftPanel";
import { Preview } from "./Preview";
import { Inspector } from "./Inspector";
import { PatchPanel, type PatchHistoryEntry } from "./PatchPanel";

const DEFAULT_PREVIEW =
  process.env.NEXT_PUBLIC_FIXMA_PREVIEW_URL ?? "http://127.0.0.1:4400/";

export function EditorShell(): React.ReactElement {
  const [profile, setProfile] = useState<ProjectProfile | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState(DEFAULT_PREVIEW);
  const [selected, setSelected] = useState<SelectedElement | null>(null);
  const [history, setHistory] = useState<PatchHistoryEntry[]>([]);
  const [pickerEnabled, setPickerEnabled] = useState(true);

  // Pull the project profile once at startup so the left panel can
  // describe the project. If the companion server isn't running, fall
  // back to a clear "not connected" state instead of throwing.
  useEffect(() => {
    let cancelled = false;
    fetchProfile().then(
      (p) => {
        if (!cancelled) setProfile(p);
      },
      (err: Error) => {
        if (!cancelled) setProfileError(err.message);
      }
    );
    return () => {
      cancelled = true;
    };
  }, []);

  const onSelect = useCallback((element: SelectedElement | null) => {
    setSelected(element);
  }, []);

  const onPatchLogged = useCallback((entry: PatchHistoryEntry) => {
    setHistory((prev) => [entry, ...prev].slice(0, 50));
  }, []);

  const onSelectionRefreshed = useCallback(
    (next: SelectedElement) => {
      setSelected(next);
    },
    []
  );

  return (
    <div className="grid h-screen w-screen grid-rows-[40px_1fr_240px] grid-cols-[260px_1fr_340px]">
      <header className="col-span-3 row-start-1 flex items-center gap-3 border-b border-editor-border bg-editor-panel px-4">
        <span className="text-sm font-semibold tracking-wide">Fixma</span>
        <span className="text-xs text-editor-muted">
          Click it. Fix it. Ship it.
        </span>
        <div className="ml-auto flex items-center gap-3 text-xs">
          <label className="flex items-center gap-2 text-editor-muted">
            Preview URL
            <input
              value={previewUrl}
              onChange={(e) => setPreviewUrl(e.target.value)}
              className="w-72 rounded border border-editor-border bg-editor-bg px-2 py-1 text-editor-ink"
            />
          </label>
          <button
            onClick={() => setPickerEnabled((p) => !p)}
            className={`rounded border px-2 py-1 ${
              pickerEnabled
                ? "border-editor-accent text-editor-accent"
                : "border-editor-border text-editor-muted"
            }`}
            title="Toggle the in-page element picker"
          >
            {pickerEnabled ? "Picker on" : "Picker off"}
          </button>
        </div>
      </header>

      <aside className="row-start-2 col-start-1 border-r border-editor-border bg-editor-panel overflow-auto">
        <LeftPanel profile={profile} error={profileError} />
      </aside>

      <main className="row-start-2 col-start-2 bg-editor-bg">
        <Preview
          url={previewUrl}
          pickerEnabled={pickerEnabled}
          onSelect={onSelect}
          selected={selected}
        />
      </main>

      <aside className="row-start-2 col-start-3 border-l border-editor-border bg-editor-panel overflow-auto">
        <Inspector
          selected={selected}
          onPatchLogged={onPatchLogged}
          onSelectionRefreshed={onSelectionRefreshed}
        />
      </aside>

      <footer className="col-span-3 row-start-3 border-t border-editor-border bg-editor-panel overflow-auto">
        <PatchPanel history={history} />
      </footer>
    </div>
  );
}
