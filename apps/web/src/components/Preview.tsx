"use client";

import { useEffect, useRef } from "react";
import type { SelectedElement } from "@fixma/shared-types";

interface Props {
  url: string;
  pickerEnabled: boolean;
  onSelect: (element: SelectedElement | null) => void;
  selected: SelectedElement | null;
}

export function Preview({
  url,
  pickerEnabled,
  onSelect,
}: Props): React.ReactElement {
  const ref = useRef<HTMLIFrameElement | null>(null);

  // Forward enable/disable commands to the in-page picker.
  useEffect(() => {
    const iframe = ref.current;
    if (!iframe) return;
    const win = iframe.contentWindow;
    if (!win) return;
    win.postMessage(
      { kind: "fixma:enable-picker", enabled: pickerEnabled },
      "*"
    );
  }, [pickerEnabled, url]);

  // Receive selection messages from inside the iframe.
  useEffect(() => {
    function onMessage(event: MessageEvent) {
      const data = event.data as
        | { kind?: string; element?: SelectedElement | null }
        | undefined;
      if (!data || typeof data !== "object") return;
      if (data.kind === "fixma:select") {
        onSelect(data.element ?? null);
      } else if (data.kind === "fixma:ready") {
        // Re-issue the picker state to a freshly loaded page.
        const iframe = ref.current;
        iframe?.contentWindow?.postMessage(
          { kind: "fixma:enable-picker", enabled: pickerEnabled },
          "*"
        );
      }
    }
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [onSelect, pickerEnabled]);

  return (
    <div className="relative h-full w-full">
      <iframe
        ref={ref}
        src={url}
        title="Fixma preview"
        className="h-full w-full bg-white"
      />
    </div>
  );
}
