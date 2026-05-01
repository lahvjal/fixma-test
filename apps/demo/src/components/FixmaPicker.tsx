"use client";

// FixmaPicker — the dev-only overlay that lives inside the previewed
// app. It is the "PreviewRuntime" half of the picker pair: highlight
// the element under the mouse, and on click, post the source
// metadata stamped by @fixma/babel-plugin to the parent editor.
//
// The component does nothing in production (the layout doesn't render
// it) and nothing when the page isn't framed by the Fixma editor.

import { useCallback, useEffect, useRef, useState } from "react";

interface FixmaTarget {
  fixmaId: string;
  file: string;
  line: number;
  column: number;
  tag: string;
  className: string;
  rect: { x: number; y: number; width: number; height: number };
}

function readFixmaTarget(node: Element): FixmaTarget | null {
  const el = node as HTMLElement;
  const id = el.getAttribute("data-fixma-id");
  const file = el.getAttribute("data-fixma-file");
  const line = el.getAttribute("data-fixma-line");
  const column = el.getAttribute("data-fixma-column");
  const tag = el.getAttribute("data-fixma-tag") ?? el.tagName.toLowerCase();
  if (!id || !file || !line || !column) return null;
  const rect = el.getBoundingClientRect();
  return {
    fixmaId: id,
    file,
    line: Number(line),
    column: Number(column),
    tag,
    className: el.getAttribute("class") ?? "",
    rect: {
      x: rect.x,
      y: rect.y,
      width: rect.width,
      height: rect.height,
    },
  };
}

// Walk up the DOM until we find a node Fixma stamped. The babel
// plugin doesn't tag every text node, so a click on a button label
// resolves to the button.
function findTraceable(start: Element | null): Element | null {
  let node: Element | null = start;
  while (node) {
    if (node.hasAttribute("data-fixma-id")) return node;
    node = node.parentElement;
  }
  return null;
}

export function FixmaPicker(): React.ReactElement | null {
  const [hover, setHover] = useState<FixmaTarget | null>(null);
  const [selected, setSelected] = useState<FixmaTarget | null>(null);
  const [embedded, setEmbedded] = useState(false);
  const enabledRef = useRef(true);

  useEffect(() => {
    // Only run when the page is framed (i.e. inside the Fixma editor).
    setEmbedded(window.parent !== window);
  }, []);

  // Listen for editor commands.
  useEffect(() => {
    if (!embedded) return;
    function onMessage(event: MessageEvent) {
      const data = event.data as { kind?: string; enabled?: boolean };
      if (!data || typeof data !== "object") return;
      if (data.kind === "fixma:enable-picker") {
        enabledRef.current = Boolean(data.enabled);
        if (!enabledRef.current) {
          setHover(null);
        }
      }
    }
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [embedded]);

  // Tell the editor we're alive so it knows the picker loaded.
  useEffect(() => {
    if (!embedded) return;
    window.parent.postMessage({ kind: "fixma:ready" }, "*");
  }, [embedded]);

  const handleMove = useCallback((event: MouseEvent) => {
    if (!enabledRef.current) return;
    const target = findTraceable(event.target as Element);
    if (!target) {
      setHover(null);
      return;
    }
    const next = readFixmaTarget(target);
    setHover(next);
  }, []);

  const handleClick = useCallback(
    (event: MouseEvent) => {
      if (!enabledRef.current) return;
      const target = findTraceable(event.target as Element);
      const data = target ? readFixmaTarget(target) : null;
      if (!data) return;
      // Block the underlying click so users can pick links/buttons
      // without navigating away from the page.
      event.preventDefault();
      event.stopPropagation();
      setSelected(data);
      if (embedded) {
        window.parent.postMessage(
          { kind: "fixma:select", element: data },
          "*"
        );
      }
    },
    [embedded]
  );

  useEffect(() => {
    if (!embedded) return;
    document.addEventListener("mousemove", handleMove);
    // capture: true so we beat React's synthetic-event handlers.
    document.addEventListener("click", handleClick, true);
    return () => {
      document.removeEventListener("mousemove", handleMove);
      document.removeEventListener("click", handleClick, true);
    };
  }, [embedded, handleMove, handleClick]);

  if (!embedded) return null;

  const showRect = hover ?? selected;
  if (!showRect) return null;

  return (
    <div
      // The overlay must never be in Fixma's source-mapped output —
      // strip the data-fixma-* attributes injected by babel by setting
      // them to empty. (The picker itself isn't editable from the
      // editor; it's tooling.)
      data-fixma-id=""
      data-fixma-file=""
      data-fixma-line="0"
      data-fixma-column="0"
      data-fixma-tag=""
      style={{
        position: "fixed",
        inset: 0,
        pointerEvents: "none",
        zIndex: 2147483646,
      }}
    >
      <div
        style={{
          position: "absolute",
          left: showRect.rect.x,
          top: showRect.rect.y,
          width: showRect.rect.width,
          height: showRect.rect.height,
          outline:
            selected && selected.fixmaId === showRect.fixmaId
              ? "2px solid #f97316"
              : "1.5px solid rgba(249, 115, 22, 0.7)",
          outlineOffset: 0,
          background:
            selected && selected.fixmaId === showRect.fixmaId
              ? "rgba(249, 115, 22, 0.08)"
              : "rgba(249, 115, 22, 0.04)",
          transition: "all 60ms linear",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: showRect.rect.x,
          top: Math.max(0, showRect.rect.y - 22),
          background: "#0f172a",
          color: "white",
          padding: "2px 8px",
          fontSize: 11,
          fontFamily:
            "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
          borderRadius: 4,
          whiteSpace: "nowrap",
        }}
      >
        {showRect.tag} · {showRect.file}:{showRect.line}
      </div>
    </div>
  );
}
