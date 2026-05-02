import type {
  PatchOperation,
  PatchResult,
  ProjectProfile,
} from "@fixma/shared-types";

// The companion server defaults to 4488. The editor never embeds
// secrets; it just speaks plain HTTP to localhost.
const SERVER =
  (typeof window !== "undefined" &&
    (window as unknown as { __FIXMA_SERVER__?: string }).__FIXMA_SERVER__) ||
  "http://127.0.0.1:4488";

async function request<T>(
  path: string,
  init?: RequestInit & { json?: unknown }
): Promise<T> {
  const res = await fetch(`${SERVER}${path}`, {
    ...init,
    headers: {
      "content-type": "application/json",
      ...(init?.headers ?? {}),
    },
    body: init?.json !== undefined ? JSON.stringify(init.json) : init?.body,
  });
  if (!res.ok) {
    const text = await res.text().catch(() => res.statusText);
    throw new Error(`${res.status}: ${text}`);
  }
  return (await res.json()) as T;
}

export async function fetchProfile(): Promise<ProjectProfile> {
  return request<ProjectProfile>("/project/scan");
}

export async function previewPatch(op: PatchOperation): Promise<PatchResult> {
  return request<PatchResult>("/patch/preview", {
    method: "POST",
    json: { op },
  });
}

export async function applyPatch(op: PatchOperation): Promise<PatchResult> {
  return request<PatchResult>("/patch/apply", {
    method: "POST",
    json: { op },
  });
}

export async function readProjectFile(file: string): Promise<string> {
  const res = await request<{ file: string; content: string }>(
    `/project/file?file=${encodeURIComponent(file)}`
  );
  return res.content;
}

export const SERVER_URL = SERVER;
