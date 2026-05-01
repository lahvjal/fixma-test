import { promises as fs } from "node:fs";
import path from "node:path";
import type { ProjectProfile } from "@fixma/shared-types";

// The MVP scanner only does the work Phase 1 calls for: read
// package.json, look for canonical config files, decide which directory
// holds routes vs. components, and emit a ProjectProfile.

async function exists(file: string): Promise<boolean> {
  try {
    await fs.access(file);
    return true;
  } catch {
    return false;
  }
}

async function readJsonIfExists(
  file: string
): Promise<Record<string, unknown> | null> {
  try {
    const content = await fs.readFile(file, "utf8");
    return JSON.parse(content) as Record<string, unknown>;
  } catch {
    return null;
  }
}

async function firstExistingDir(
  root: string,
  candidates: string[]
): Promise<string | undefined> {
  for (const c of candidates) {
    const abs = path.join(root, c);
    try {
      const stat = await fs.stat(abs);
      if (stat.isDirectory()) return c;
    } catch {
      // keep looking
    }
  }
  return undefined;
}

async function firstExistingFile(
  root: string,
  candidates: string[]
): Promise<string | undefined> {
  for (const c of candidates) {
    if (await exists(path.join(root, c))) return c;
  }
  return undefined;
}

interface DepBag {
  deps: Record<string, string>;
  dev: Record<string, string>;
}

async function readDeps(root: string): Promise<DepBag> {
  const pkg = await readJsonIfExists(path.join(root, "package.json"));
  const deps = (pkg?.dependencies ?? {}) as Record<string, string>;
  const dev = (pkg?.devDependencies ?? {}) as Record<string, string>;
  return { deps, dev };
}

function has(bag: DepBag, name: string): boolean {
  return Boolean(bag.deps[name] ?? bag.dev[name]);
}

export async function scanProject(root: string): Promise<ProjectProfile> {
  const bag = await readDeps(root);

  const framework: ProjectProfile["framework"] = has(bag, "next")
    ? "nextjs"
    : has(bag, "vite")
      ? "vite"
      : "unknown";

  const language: ProjectProfile["language"] =
    (await exists(path.join(root, "tsconfig.json"))) || has(bag, "typescript")
      ? "typescript"
      : "javascript";

  // App Router lives at app/ or src/app/. Pages Router lives at pages/
  // or src/pages/. Both can coexist; we report whichever we see first.
  const appDir = await firstExistingDir(root, ["src/app", "app"]);
  const pagesDir = await firstExistingDir(root, ["src/pages", "pages"]);
  const router: ProjectProfile["router"] | undefined = appDir
    ? "app-router"
    : pagesDir
      ? "pages-router"
      : undefined;

  const routes = appDir ?? pagesDir;

  const uiComponents = await firstExistingDir(root, [
    "src/components/ui",
    "components/ui",
  ]);
  const featureComponents = await firstExistingDir(root, [
    "src/components",
    "components",
    "src/features",
  ]);

  const globalStyles = await firstExistingFile(root, [
    "src/app/globals.css",
    "app/globals.css",
    "src/styles/globals.css",
    "styles/globals.css",
  ]);

  const utils = await firstExistingFile(root, [
    "src/lib/utils.ts",
    "lib/utils.ts",
    "src/lib/utils.js",
    "lib/utils.js",
  ]);

  const tailwindConfig = await firstExistingFile(root, [
    "tailwind.config.ts",
    "tailwind.config.js",
    "tailwind.config.cjs",
    "tailwind.config.mjs",
  ]);

  const styling = {
    tailwind: Boolean(tailwindConfig) || has(bag, "tailwindcss"),
    cssVariables: false, // populated below
    cva: has(bag, "class-variance-authority"),
    cssModules: false,
    styledComponents: has(bag, "styled-components"),
  };

  if (globalStyles) {
    try {
      const content = await fs.readFile(path.join(root, globalStyles), "utf8");
      // The shadcn convention is `@layer base { :root { --primary: ...; } }`.
      styling.cssVariables = /--[\w-]+\s*:/.test(content);
    } catch {
      // ignore — styling.cssVariables stays false
    }
  }

  const componentsJson = await readJsonIfExists(
    path.join(root, "components.json")
  );
  const isShadcn = Boolean(componentsJson);

  const editableZones = [appDir, pagesDir, featureComponents, uiComponents]
    .filter((p): p is string => Boolean(p))
    .filter((p, i, arr) => arr.indexOf(p) === i);

  const profile: ProjectProfile = {
    framework,
    router,
    language,
    paths: {
      routes,
      uiComponents,
      featureComponents,
      globalStyles,
      utils,
    },
    styling,
    conventions: {
      classMergeFunction: utils ? "cn" : undefined,
      componentVariantPattern: styling.cva ? "cva" : null,
    },
    editableZones,
    lockedZones: ["node_modules", ".next", "dist", "build", ".turbo"],
    recipe:
      framework === "nextjs" && styling.tailwind && isShadcn
        ? "next-tailwind-shadcn"
        : framework === "nextjs" && styling.tailwind
          ? "next-tailwind"
          : framework === "vite" && styling.tailwind
            ? "vite-react-tailwind"
            : undefined,
  };

  return profile;
}
