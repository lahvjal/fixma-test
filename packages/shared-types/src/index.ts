// Shared types for the Fixma ecosystem.
// These types are intentionally minimal in the MVP — extend as new
// graphs (StyleGraph, BindingGraph) come online in later phases.

export type Confidence = "safe" | "needs-review" | "read-only" | "blocked";

export type PatchScope =
  | "selected-element"
  | "component-instance"
  | "component-base"
  | "component-variant"
  | "global-token"
  | "all-matching";

export interface SourceLocation {
  file: string;
  line: number;
  column: number;
}

export interface SelectedElement {
  fixmaId: string;
  file: string;
  line: number;
  column: number;
  component?: string;
  tag: string;
  className: string;
  rect: { x: number; y: number; width: number; height: number };
}

// PatchEngine — every code change is a structured operation. AI never
// invents these; the editor UI proposes one and the user approves it.
export type PatchOperation =
  | ReplaceTailwindClassOp
  | AddTailwindClassOp
  | RemoveTailwindClassOp;

export interface ReplaceTailwindClassOp {
  operation: "replaceTailwindClass";
  file: string;
  line: number;
  column: number;
  from: string;
  to: string;
  scope: PatchScope;
  confidence: Confidence;
}

export interface AddTailwindClassOp {
  operation: "addTailwindClass";
  file: string;
  line: number;
  column: number;
  className: string;
  scope: PatchScope;
  confidence: Confidence;
}

export interface RemoveTailwindClassOp {
  operation: "removeTailwindClass";
  file: string;
  line: number;
  column: number;
  className: string;
  scope: PatchScope;
  confidence: Confidence;
}

export interface PatchResult {
  ok: boolean;
  file: string;
  before: string;
  after: string;
  diff: string;
  error?: string;
}

// Project profile — the durable record of what Fixma knows about a project.
// Created by the project-scanner during onboarding.
export interface ProjectProfile {
  framework: "nextjs" | "vite" | "unknown";
  router?: "app-router" | "pages-router";
  language: "typescript" | "javascript";
  paths: {
    routes?: string;
    uiComponents?: string;
    featureComponents?: string;
    globalStyles?: string;
    utils?: string;
  };
  styling: {
    tailwind: boolean;
    cssVariables: boolean;
    cva: boolean;
    cssModules: boolean;
    styledComponents: boolean;
  };
  conventions: {
    classMergeFunction?: string;
    componentVariantPattern?: "cva" | "tv" | null;
  };
  editableZones: string[];
  lockedZones: string[];
  recipe?: string;
}

// Wire protocol between the Fixma editor (web) and the companion server.
export type FixmaRequest =
  | { kind: "scan"; projectRoot: string }
  | { kind: "readFile"; file: string }
  | { kind: "applyPatch"; op: PatchOperation }
  | { kind: "previewPatch"; op: PatchOperation };

export type FixmaResponse =
  | { kind: "scan"; profile: ProjectProfile }
  | { kind: "readFile"; file: string; content: string }
  | { kind: "applyPatch"; result: PatchResult }
  | { kind: "previewPatch"; result: PatchResult }
  | { kind: "error"; error: string };

// Messages the in-page picker sends to the editor via postMessage.
export type PickerMessage =
  | { kind: "fixma:hover"; element: SelectedElement | null }
  | { kind: "fixma:select"; element: SelectedElement | null }
  | { kind: "fixma:ready" };

// Messages the editor sends into the previewed iframe.
export type EditorToPickerMessage =
  | { kind: "fixma:enable-picker"; enabled: boolean }
  | { kind: "fixma:highlight"; fixmaId: string | null };
