# Fixma

> **Click it. Fix it. Ship it.**

A visual editor for real frontend code. Open a running React/Tailwind app,
click any rendered element, edit its classes visually, and save a clean,
traceable patch back to the source file.

This repo is the working monorepo. The full product vision lives in
[`BUILD_PLAN.md`](./BUILD_PLAN.md). The code here implements **Phase 0 – Phase 4**
end-to-end: project scan, source metadata injection, element picker,
Tailwind inspector, deterministic patch engine.

## Layout

```
apps/
  demo/              Sample Next.js + Tailwind app (the "edit target")
  web/               The Fixma editor UI (iframe preview + inspector)
  companion-server/  Local Fastify server: scan, read, patch, apply
packages/
  babel-plugin-fixma/    Stamps data-fixma-* metadata onto JSX in dev
  patch-engine/          AST-driven Tailwind class patches
  project-scanner/       Detects framework, router, styling stack
  tailwind-intelligence/ Class parsing, family grouping, conflict eviction
  shared-types/          Wire types shared across editor + server
recipes/             Stack profiles (Next + Tailwind + shadcn, Vite + Tailwind)
```

## Run it

In three terminals, from the repo root:

```bash
pnpm install

# 1. The demo app — what you're editing
pnpm demo        # → http://127.0.0.1:4400

# 2. The companion server — does the actual file writes
pnpm server      # → http://127.0.0.1:4488

# 3. The editor — point your browser here
pnpm web         # → http://127.0.0.1:4500
```

Open the editor, hover the demo, click an element, edit a class, hit Apply.
The change is written to `apps/demo/src/app/page.tsx` and Next hot-reloads.

## What works today

- **Source mapping** — every JSX element gets stamped with file/line/column in
  dev mode by the babel plugin. Production builds strip it.
- **Project scan** — `/project/scan` returns a `ProjectProfile` with framework,
  router, language, styling stack.
- **Element picker** — hover/click overlay inside the iframe; postMessage to
  the editor.
- **Tailwind inspector** — classes grouped by family (padding-y, border-radius,
  text-color…) so you can see what's editable.
- **Patches** — `replaceTailwindClass`, `addTailwindClass`, `removeTailwindClass`.
  Conflicts are auto-evicted (`py-32` knocks out `py-20`).
- **Diffs + history** — every applied patch shows a unified diff and stays in
  the bottom panel.
- **Safety boundary** — patches that escape the project root, target dynamic
  classNames, or can't find their JSX node fail loudly with a clear error.

## What doesn't yet (intentionally)

The plan calls these out as later phases. They're not stubbed; we just
haven't built them:

- CVA variant editing (Phase 6)
- CSS variable / token editing (Phase 7)
- BindingGraph and prop-disconnect warnings (Phase 8)
- AI context assistant (Phase 9)
- Structure editing — insert/wrap/move JSX (Phase 10)
- Accessibility & state binding tracking (Phase 11)
- Design-system cleanup tools (Phase 12)

## Architecture rules

The plan boils Fixma's discipline down to four lines. The code keeps to them:

```
AI is the guide.
The graph is the truth.
The PatchEngine is the writer.
The user is the approver.
```

There is no AI in the MVP — there's nothing for it to safely do yet. When it
arrives in Phase 9 it will only receive verified graph data and never call
the patch engine directly.

## Development

- Node 20+, pnpm 10
- `pnpm typecheck` runs `tsc --noEmit` across every workspace package
- `pnpm build` builds all apps (Next.js production builds for `web` and `demo`)
- The companion server enforces a project-root boundary on every file path

The companion server defaults to `apps/demo/` as its project root. Point it
at any other Next.js + Tailwind project with:

```bash
curl -X POST http://127.0.0.1:4488/project/use \
  -H 'content-type: application/json' \
  -d '{"projectRoot":"/absolute/path/to/your/app"}'
```

That project needs the babel plugin wired in to be clickable — see
`apps/demo/.babelrc.js` for the one-line setup.
