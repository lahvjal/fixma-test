# Fixma — Full Build Plan & Brand Foundation

## 1. Product Summary

**Fixma** is a code-native visual editor for real frontend codebases.

It lets users open a running frontend app, click any rendered UI element, understand where that element comes from in the source code, visually edit styles/layout/structure, and save those updates back as clean, traceable code patches.

Fixma is not a Figma replacement, no-code builder, or AI code generator. It is the missing middle layer between design, code, and browser inspection.

### One-liner

> **A visual editor for fixing real frontend code.**

### Tagline

> **Click it. Fix it. Ship it.**

### Product Promise

Fixma lets designers and developers visually polish real UI without losing connection to the actual source code.

### Core Rule

> **If Fixma can trace it, Fixma can edit it. If Fixma cannot trace it, it should not guess.**

### AI Rule

> **AI guides. Fixma patches.**

AI can help explain context, summarize project structure, recommend scopes, and clarify risks. AI does not directly write code, generate final patches, modify business logic, or become the source of truth.

---

## 2. The Problem

Modern frontend teams work across several disconnected tools:

- Figma for design
- Cursor / VS Code for implementation
- Browser DevTools for visual debugging
- Storybook for component previews
- GitHub for review
- Tailwind/CSS/token files for styling

The pain point happens after the first build:

1. The design is mostly implemented.
2. The UI still needs spacing, layout, responsive, typography, and polish fixes.
3. The user inspects elements in DevTools.
4. They manually hunt through files to recreate the visual fix.
5. They risk editing the wrong class, token, prop, or component scope.

Fixma solves this by making visual edits traceable and permanent.

---

## 3. The Fixma Workflow

```txt
Open project
   ↓
Fixma scans structure, stack, routes, components, and styles
   ↓
Fixma runs or connects to local dev preview
   ↓
User clicks any rendered element
   ↓
Fixma maps that element to source code
   ↓
Fixma shows styles, props, state, bindings, and editability
   ↓
User makes visual edits
   ↓
Fixma generates deterministic patch
   ↓
User reviews diff
   ↓
Patch is applied
   ↓
Preview hot reloads
```

The first magic moment:

> A user clicks a hero section, changes vertical padding visually, and Fixma updates `py-20` to `py-32` in the exact source file.

---

## 4. Brand Foundation

## Brand Name

# Fixma

The name works because it sounds like:

- “Fix my UI”
- A tool for fixing visual code problems
- A practical design/dev workflow tool
- A modern alternative to temporary DevTools edits

## Brand Positioning

Fixma should be positioned as a practical product, not a magical one.

### Primary Positioning

> **Fixma is a visual editor for real frontend code.**

### Secondary Positioning

> **DevTools that saves clean code.**

### Expanded Positioning

> Fixma helps frontend teams visually inspect, edit, and patch real UI code without relying on AI guesses or messy generated output.

## Brand Personality

Fixma should feel:

- Precise
- Fast
- Useful
- Clean
- Developer-trusted
- Designer-friendly
- Practical
- Confident
- Slightly playful, but not gimmicky

## Brand Voice

Fixma should speak in plain, confident language.

Avoid:

- “Magical AI-powered design-to-code”
- “No-code website builder”
- “Replace your developers”
- “Generate perfect code from any design”

Use:

- “Traceable edits”
- “Clean patches”
- “Real source code”
- “Visual fixes”
- “Safe writeback”
- “Code-aware UI editing”

## Brand Messaging Pillars

### 1. Fix Real UI

Fixma edits the UI you already built, not a fake mockup.

### 2. Stay Connected to Source

Every visual element maps back to files, components, styles, and bindings.

### 3. Patch, Don’t Guess

Fixma turns visual edits into deterministic patches.

### 4. AI Guides, Fixma Patches

AI explains context and risk. The PatchEngine writes verified changes.

### 5. Respect the Codebase

Fixma preserves project conventions, component structure, tokens, and developer intent.

## Tagline Options

Recommended primary tagline:

> **Click it. Fix it. Ship it.**

Other options:

- Fix your UI at the source.
- Visual fixes for real codebases.
- Click any element. Fix the source.
- DevTools that saves clean code.
- The visual editor for frontend source code.

## Homepage Hero Copy

```md
# Click it. Fix it. Ship it.

Fixma is a visual editor for real frontend codebases.

Click any rendered UI element, edit styles and layout visually, and save clean, traceable patches back to your source code.

No code guessing. No messy exports. Just visual fixes connected to real code.
```

## Short Product Description

```md
Fixma helps designers and developers polish frontend UI directly in the running app. It maps rendered elements back to source files, understands styles and bindings, and turns visual edits into reviewable code patches.
```

---

## 5. Product Principles

## 1. Code Is the Source of Truth

Fixma should not create a separate design file that becomes disconnected from production.

The real frontend codebase is the source of truth.

## 2. Visual Edits Must Be Traceable

Every editable visual control must map to a known source location.

Example:

```txt
Padding Y → py-20 → components/Hero.tsx → line 18
```

## 3. Patches Must Be Deterministic

Fixma should not rely on AI to write code.

Every code change should be represented as a structured operation:

```json
{
  "operation": "replaceTailwindClass",
  "file": "components/Hero.tsx",
  "from": "py-20",
  "to": "py-32"
}
```

## 4. Users Must Choose Scope

When a change could apply to multiple places, Fixma should ask:

```txt
Apply to:
○ This element only
○ This component
○ This variant
○ This token
○ All matching elements
```

## 5. AI Is Context Only

AI helps explain what Fixma already knows.

AI does not directly write code.

## 6. Safety Over Magic

When Fixma cannot confidently trace or patch something, it should be honest.

```txt
This element is view-only.
This edit needs review.
This style is dynamic.
This change may disconnect a prop.
```

---

## 6. Recommended Tech Stack

## Primary MVP Stack

Fixma should start with one focused ecosystem:

```txt
Next.js + React + TypeScript + Tailwind CSS + shadcn/ui + CVA
```

This is the best first target because:

- Tailwind classes are parseable and replaceable.
- shadcn/ui has predictable component structure.
- CVA provides explicit component variants.
- Next.js is widely used.
- TypeScript helps with prop and component analysis.
- This stack matches the likely early user base.

---

## Fixma App Stack

### Frontend

Recommended:

```txt
Next.js
React
TypeScript
Tailwind CSS
shadcn/ui
Radix UI
Zustand or Jotai
TanStack Query
Monaco Editor
```

Why:

- Next.js/React keeps the product aligned with the target codebases.
- shadcn/ui gives fast, polished internal UI.
- Monaco can show code diffs and source previews.
- Zustand/Jotai keeps editor state manageable.
- TanStack Query works well for async project scanning, file reading, and patch operations.

### Desktop / Local Access

Recommended early path:

```txt
Tauri
```

Alternative:

```txt
Electron
```

Recommendation: **Tauri first**, unless Electron provides a faster prototype.

Why Tauri:

- Smaller app size
- Better performance
- Rust backend can safely handle file operations
- Good fit for local filesystem access

Why Electron may still be valid:

- Faster ecosystem for Node-based tooling
- Easier integration with existing JS parsers
- More mature for desktop dev workflows

Practical recommendation:

- Prototype as a local web app + Node companion server.
- Move to Tauri or Electron after the core engine works.

### Local Companion Server

Recommended:

```txt
Node.js
Fastify or Hono
WebSocket server
chokidar for file watching
execa for running dev commands
```

Purpose:

- Read project files
- Write patches
- Watch file changes
- Start/stop dev server
- Communicate with browser preview
- Run scanners/parsers

### Parsing and Code Analysis

Recommended:

```txt
TypeScript Compiler API
ts-morph
Babel parser
Recast or jscodeshift
PostCSS
Tailwind parser utilities
```

Use cases:

- Parse TS/TSX files
- Find components and JSX nodes
- Find className strings
- Parse `cn()` calls
- Parse `cva()` configs
- Preserve formatting when writing patches
- Update CSS variables and CSS rules

### Tailwind Intelligence

Recommended:

```txt
tailwind-merge
clsx parser support
Tailwind config resolver
custom Tailwind class map
```

Use cases:

- Detect class conflicts
- Replace classes safely
- Understand spacing, color, radius, typography utilities
- Resolve custom theme values

### Runtime Preview

Recommended:

```txt
iframe-based preview
local dev server connection
browser overlay for element selection
runtime metadata injection plugin
WebSocket communication
```

### Dev Plugin

Fixma likely needs a dev-only plugin that injects source metadata into rendered elements.

Potential plugin targets:

```txt
Vite plugin
Next.js SWC/Babel plugin
Webpack loader
Babel transform
```

MVP approach:

- Start with a Babel/SWC transform for React/Next dev mode.
- Inject data attributes into JSX elements.

Example:

```html
<section
  data-fixma-id="el_123"
  data-fixma-file="components/Hero.tsx"
  data-fixma-line="18"
  data-fixma-component="HeroSection"
>
```

Production builds should strip all Fixma metadata.

### AI Layer

Recommended:

```txt
OpenAI API or compatible LLM provider
Structured JSON prompts
Strict tool boundaries
```

AI should only receive verified project graph summaries, not blindly crawl and mutate code.

AI output should be used for:

- Explanations
- Summaries
- Naming suggestions
- Scope guidance
- Risk explanations
- Project onboarding descriptions

### Storage

For MVP:

```txt
Local project metadata files
SQLite optional
```

Potential local files:

```txt
.fixma/project-profile.json
.fixma/patch-history.json
.fixma/recipes.json
.fixma/ignored-paths.json
```

Later:

```txt
Cloud workspace
Team accounts
Project history
Shared recipes
Billing
```

Possible cloud stack later:

```txt
Supabase
Postgres
Auth
Storage
Stripe
```

---

## 7. Core Architecture

```txt
Fixma Desktop/Web App
   ↓
Local Companion Server
   ↓
Project Scanner
   ↓
Recipe Matcher
   ↓
SourceGraph
   ↓
StyleGraph
   ↓
BindingGraph
   ↓
PreviewRuntime
   ↓
SafetyEngine
   ↓
ScopeResolver
   ↓
PatchEngine
   ↓
Codebase
```

---

## 8. Core Internal Systems

## 8.1 Project Recipe System

Recipes define expected patterns for known stacks.

Example recipe:

```json
{
  "name": "Next.js + Tailwind + shadcn",
  "framework": "nextjs",
  "styleSystems": ["tailwind", "css-variables", "cva"],
  "expectedPaths": [
    "app",
    "src/app",
    "components/ui",
    "src/components/ui",
    "app/globals.css",
    "src/app/globals.css",
    "tailwind.config.ts",
    "components.json"
  ],
  "editableTargets": [
    "className",
    "cva",
    "cssVariables",
    "tailwindConfig"
  ]
}
```

The recipe gives Fixma deterministic expectations.

## 8.2 AI Project Analyst

AI can help interpret project structure, but findings must be verified.

Allowed AI uses:

- Summarize scanned project structure
- Suggest likely project conventions
- Explain recipe match
- Label folders by purpose
- Explain limitations and risks

Not allowed:

- Directly rewrite files
- Decide final editability without verification
- Delete or move source code

## 8.3 Project Profile

After onboarding, Fixma creates a durable profile.

Example:

```json
{
  "framework": "nextjs",
  "router": "app-router",
  "language": "typescript",
  "paths": {
    "routes": "src/app",
    "uiComponents": "src/components/ui",
    "featureComponents": "src/features",
    "globalStyles": "src/app/globals.css",
    "utils": "src/lib/utils.ts"
  },
  "styling": {
    "tailwind": true,
    "cssVariables": true,
    "cva": true,
    "cssModules": false,
    "styledComponents": false
  },
  "conventions": {
    "classMergeFunction": "cn",
    "componentVariantPattern": "cva"
  },
  "editableZones": ["src/app", "src/components", "src/features"],
  "lockedZones": ["node_modules", ".next", "dist", "build"]
}
```

## 8.4 SourceGraph

Maps:

- Files
- Imports/exports
- Components
- JSX elements
- Props
- Source locations
- Parent/child relationships

## 8.5 StyleGraph

Maps:

- Tailwind classes
- CSS variables
- CSS files
- CVA variants
- Responsive classes
- State classes
- Computed styles
- Style source locations

Example:

```txt
Button → root element → border-radius → rounded-md → button.tsx line 14
```

## 8.6 BindingGraph

Maps:

- Props
- State
- Events
- Children/slots
- Conditional rendering
- Accessibility bindings
- Form bindings

Example:

```txt
ctaLabel → button text
onCtaClick → button onClick
imageUrl → img src
title → h3 text + img alt
```

## 8.7 PreviewRuntime

Responsibilities:

- Run or connect to the local dev server
- Render app in iframe/browser preview
- Inject element picker overlay
- Read computed styles
- Connect DOM elements to source metadata
- Send selected element data back to Fixma

## 8.8 ScopeResolver

Determines where changes should live.

Possible scopes:

```txt
This element only
This component instance
This component base style
This component variant
This prop
This state branch
This breakpoint
This global token
All matching elements
```

## 8.9 SafetyEngine

Classifies edits:

```txt
Safe
Needs review
Read-only
Blocked
```

Examples:

- Static Tailwind class replacement = safe
- Conditional class branch = needs review
- Third-party internal DOM = read-only
- Business logic mutation = blocked

## 8.10 PatchEngine

Generates deterministic code operations.

Example operations:

```txt
replaceTailwindClass
addTailwindClass
removeTailwindClass
updateCssVariable
updateCvaVariant
updateComponentProp
insertJsxElement
wrapJsxNode
moveJsxNode
replaceJsxElement
reconnectPropBinding
```

Every patch should be:

- Reviewable
- Reversible
- Scoped
- Traceable
- Format-preserving

---

## 9. AI Boundary Policy

## Allowed AI Uses

AI can:

- Summarize project structure
- Explain selected elements
- Explain why an edit is safe/unsafe
- Recommend scope options
- Summarize impact
- Suggest token/variant names
- Explain accessibility risks
- Summarize generated patches
- Suggest design-system cleanup opportunities

## Forbidden AI Uses

AI cannot:

- Directly write files
- Generate final patches
- Modify business logic
- Delete props
- Move JSX freely
- Invent component APIs
- Change server/client boundaries
- Modify event handlers
- Refactor folders
- Apply changes without user approval

## AI Contract

```md
AI is the guide.
The graph is the truth.
The PatchEngine is the writer.
The user is the approver.
```

---

## 10. Main App Interface

## Primary Layout

```txt
Left Panel: Project tree / UI map / components
Center: Live preview
Right Panel: Inspector / styles / bindings / scope
Bottom Panel: Patch diff / patch history / console
```

## Left Panel

Shows:

- Routes
- Components
- UI primitives
- Design tokens
- Current page structure
- Search

## Center Preview

Shows:

- Running app
- Element selection overlay
- Hover outlines
- Selected element box model
- Breakpoint preview
- State preview

## Right Inspector

Tabs:

```txt
Styles
Layout
Props
Bindings
Accessibility
Scope
AI Context
```

## Bottom Patch Panel

Shows:

- Generated patch
- File diff
- Confidence level
- Impact summary
- Apply / undo controls

---

## 11. MVP Scope

## MVP Name

**Fixma MVP: Visual Tailwind Patch Editor**

## MVP Target Stack

```txt
Next.js
React
TypeScript
Tailwind CSS
shadcn/ui
CVA
CSS variables
```

## MVP Core Features

1. Open local project
2. Detect framework and styling stack
3. Match project recipe
4. Generate project profile
5. Run/connect to local dev server
6. Render app preview
7. Click traceable DOM elements
8. Show source file and line
9. Parse static Tailwind className strings
10. Parse basic `cn()` usage
11. Parse basic CVA usage
12. Show editable style controls
13. Replace/add/remove Tailwind classes
14. Preview code diff
15. Save patch to file
16. Hot reload preview
17. Undo patch
18. AI explains selected element and patch impact

## MVP Editable Properties

```txt
padding
margin
gap
width
height
max-width
display
flex direction
align items
justify content
grid columns
background color
text color
font size
font weight
border
radius
shadow
opacity
responsive breakpoint classes
```

## MVP Non-Goals

Do not support yet:

- Full Figma-style canvas
- Freeform dragging
- Full page builder
- Database-connected editing
- Complex animation editing
- Full CSS-in-JS support
- Arbitrary AI code generation
- Deep third-party component editing
- Advanced form editing
- Full structure editing

---

## 12. Build Plan by Phases

# Phase 0 — Product Definition & Technical Prototype

## Goal

Prove the core concept: Fixma can map a rendered element back to source and update a Tailwind class safely.

## Deliverables

- Finalize product principles
- Define AI boundary policy
- Define MVP stack
- Create sample Next.js/Tailwind project
- Prototype element metadata injection
- Prototype className parsing
- Prototype one patch operation: `replaceTailwindClass`

## Success Criteria

- Click a rendered element
- Identify source file/line
- Replace one class
- Save file
- Hot reload works

---

# Phase 1 — Local Project Scanner

## Goal

Scan a real project and understand its structure.

## Features

- Read `package.json`
- Detect framework
- Detect Tailwind
- Detect Next.js App Router vs Pages Router
- Detect TypeScript
- Detect shadcn/ui
- Detect CVA
- Detect global CSS files
- Detect route directories
- Detect component directories

## Deliverables

- Project scanner
- Recipe matcher
- Basic project profile
- Onboarding report
- AI-generated summary from verified scan data

## Success Criteria

- Open a local Next.js/Tailwind project
- Fixma identifies main paths and styling stack
- User sees project report

---

# Phase 2 — PreviewRuntime & Element Selection

## Goal

Run the app preview and allow users to select rendered elements.

## Features

- Start/connect local dev server
- Render preview in iframe
- Add element picker overlay
- Hover/select DOM elements
- Read computed styles
- Display tag, dimensions, className, and source metadata

## Deliverables

- Preview iframe
- Element picker
- Runtime bridge
- Source metadata injection MVP

## Success Criteria

- User can click any traceable element
- Fixma displays source file and current className

---

# Phase 3 — Tailwind Style Inspector

## Goal

Convert Tailwind classes into visual controls.

## Features

- Parse className strings
- Map classes to style properties
- Display spacing controls
- Display layout controls
- Display color controls
- Display typography controls
- Display border/radius/shadow controls
- Show inherited vs direct styles
- Show responsive variants

## Deliverables

- Tailwind class parser
- Style control panel
- Class conflict detection
- Basic Tailwind theme resolver

## Success Criteria

- `py-20` appears as vertical padding
- `rounded-xl` appears as radius
- `bg-primary` appears as background
- Responsive classes show under breakpoint controls

---

# Phase 4 — PatchEngine MVP

## Goal

Turn visual style edits into deterministic file patches.

## Features

- Replace Tailwind class
- Add Tailwind class
- Remove conflicting Tailwind class
- Preview diff
- Apply patch
- Undo patch
- Preserve formatting
- Store patch history

## Deliverables

- Patch operation format
- Patch preview UI
- Apply/revert system
- Patch history file

## Success Criteria

- User changes padding visually
- Fixma updates source file correctly
- Preview hot reloads
- User can undo

---

# Phase 5 — ScopeResolver MVP

## Goal

Let the user decide where changes should apply.

## Features

- This element only
- Component-level class update
- CVA variant update where detected
- Token update where detected
- Impact preview for broad changes

## Deliverables

- Scope selection UI
- Scope recommendations
- AI scope explanation
- Safety confidence display

## Success Criteria

- User can choose whether a visual edit applies to one element or a broader style source
- Fixma does not silently make global changes

---

# Phase 6 — CVA and shadcn Support

## Goal

Understand component variant systems.

## Features

- Parse `cva()` configs
- Identify base styles
- Identify variant branches
- Identify size branches
- Edit CVA classes visually
- Detect Button/Card/Input patterns
- Show component variant inspector

## Deliverables

- CVA parser
- Variant editor
- shadcn component recognizer
- Variant patch operations

## Success Criteria

- User selects a Button
- Fixma shows base, variant, and size styles
- User edits `Button → size.lg` or `Button → variant.primary`

---

# Phase 7 — Token and CSS Variable Editing

## Goal

Allow global token-level edits safely.

## Features

- Detect CSS variables in globals.css
- Map Tailwind semantic colors to variables
- Show token usage impact
- Edit colors, radius, spacing, typography variables
- Suggest token names with AI
- Preview affected components/routes

## Deliverables

- Token scanner
- CSS variable editor
- Token impact analysis
- Token patch operations

## Success Criteria

- User changes `--primary`
- Fixma shows affected components before saving
- Patch updates the correct CSS variable

---

# Phase 8 — BindingGraph MVP

## Goal

Understand props and prevent disconnected component contracts.

## Features

- Parse component props
- Detect prop usage in JSX text
- Detect prop usage in attributes
- Detect event handler props
- Detect children usage
- Show binding inspector
- Warn when structural changes disconnect props

## Deliverables

- Prop parser
- BindingGraph MVP
- Binding inspector UI
- Disconnected prop warnings

## Success Criteria

- Fixma identifies `ctaLabel → button text`
- Fixma identifies `onCtaClick → button onClick`
- User is warned before deleting/replacing bound elements

---

# Phase 9 — AI Context Assistant

## Goal

Make Fixma easier to understand without making AI the code writer.

## Features

- Project onboarding explanation
- Selected element explanation
- Scope guidance
- Patch summary
- Impact summary
- Risk explanation
- Token naming suggestions
- Design-system cleanup suggestions

## Deliverables

- AI prompt templates
- Verified-data-only context payloads
- AI response UI
- AI boundary enforcement

## Success Criteria

- AI explains what is selected and why an edit is safe/unsafe
- AI never directly writes a file

---

# Phase 10 — Structure Editing Foundation

## Goal

Allow safe addition and nesting of elements.

## Features

- Insert JSX element
- Add child element
- Add sibling element
- Wrap selected element
- Move sibling within same parent
- Replace element tag
- Style newly inserted element
- Patch preview for structure changes

## Supported Elements

```txt
div
section
article
header
footer
main
nav
h1-h6
p
span
img
button
a
ul
ol
li
form
label
input
textarea
```

## Deliverables

- Structure operation format
- Insert/wrap/move operations
- Semantic HTML guidance
- Structure safety checks

## Success Criteria

- User adds a new paragraph inside a hero section
- Fixma inserts JSX at the correct location
- User can style the new element visually

---

# Phase 11 — Advanced Bindings, State, and Accessibility

## Goal

Protect app behavior during visual edits.

## Features

- Track `useState` bindings
- Track conditional rendering
- Track form label/input relationships
- Track aria bindings
- Track image alt relationships
- Track modal/dialog accessibility basics
- Reconnect props/state/events to new elements

## Deliverables

- State binding analyzer
- Accessibility binding checker
- Reconnect UI
- Form safety rules

## Success Criteria

- Fixma warns when a form input loses its label
- Fixma warns when a button loses its click handler
- User can reconnect a prop to a new element

---

# Phase 12 — Design-System Cleanup Tools

## Goal

Help teams reduce UI drift.

## Features

- Detect repeated class patterns
- Detect hardcoded colors
- Detect inconsistent spacing/radius
- Detect similar components
- Suggest tokenization
- Suggest component extraction
- Suggest variant creation

## Deliverables

- UI inventory
- Drift report
- Cleanup suggestions
- AI explanations from verified metrics

## Success Criteria

- Fixma identifies repeated card styles
- User can convert repeated values into tokens or variants through deterministic operations

---

## 13. Future Platform Features

Later versions can add:

- GitHub integration
- Pull request creation
- Team comments
- Patch approvals
- Shared recipes
- Cloud project history
- Visual regression snapshots
- Storybook integration
- Figma reference comparison
- Browser extension mode
- Multi-framework recipes
- Vue/Svelte support
- React Native support
- Design token package publishing

---

## 14. Recommended Development Order

Recommended practical order:

```txt
1. Prototype class patching
2. Build project scanner
3. Build preview runtime
4. Build Tailwind inspector
5. Build PatchEngine
6. Add undo/history
7. Add CVA support
8. Add token support
9. Add AI explanations
10. Add BindingGraph
11. Add structure editing
12. Add accessibility/state awareness
```

Do not start with:

- Full AI assistant
- Full visual canvas
- Multi-framework support
- Cloud collaboration
- Complex structure editing

Start with the magic:

> Click an element, change a class visually, save the right file.

---

## 15. MVP Technical Milestones

## Milestone 1 — Static Project Scan

- Open folder
- Read package.json
- Detect stack
- Show project profile

## Milestone 2 — Render Preview

- Start dev server
- Load iframe
- Select DOM element

## Milestone 3 — Source Mapping

- Inject metadata
- Map DOM element to source file
- Show source location

## Milestone 4 — Tailwind Parsing

- Parse className
- Map classes to controls
- Show editable properties

## Milestone 5 — Patch Save

- Replace class
- Preview diff
- Save file
- Hot reload
- Undo

## Milestone 6 — CVA Support

- Parse variants
- Edit variant classes
- Save patch

## Milestone 7 — AI Context

- Explain project
- Explain selected element
- Explain patch
- Explain risk

---

## 16. Risks and Mitigations

## Risk: Real codebases are messy

Mitigation:

- Start with one recipe
- Use confidence levels
- Mark unclear areas as review/read-only

## Risk: AI hallucination

Mitigation:

- AI only receives verified graph data
- AI cannot write code
- AI output is explanatory only

## Risk: Patches break formatting

Mitigation:

- Use AST tools carefully
- Preserve existing formatting
- Prefer small localized patches
- Show diffs before saving

## Risk: Source mapping is unreliable

Mitigation:

- Build dev plugin early
- Inject metadata only in dev
- Use AST node IDs where possible

## Risk: Users accidentally make global changes

Mitigation:

- Require scope selection
- Show impact analysis
- Show confidence level

## Risk: Structure editing creates messy code

Mitigation:

- Delay structure editing
- Use controlled operations
- Avoid freeform dragging early

---

## 17. Success Metrics

## Product Metrics

- Time saved per UI fix
- Number of successful patches
- Patch undo rate
- Patch confidence distribution
- Percentage of traceable elements
- Percentage of safe edits vs review edits
- User retention after first project

## MVP Success Signal

A user should say:

> “I used Fixma instead of DevTools because it actually saved the change to the right file.”

## North Star Metric

```txt
Clean visual patches applied per project
```

---

## 18. Suggested File Structure for Fixma App

```txt
fixma/
├── apps/
│   ├── desktop/
│   ├── web/
│   └── companion-server/
├── packages/
│   ├── project-scanner/
│   ├── recipe-engine/
│   ├── source-graph/
│   ├── style-graph/
│   ├── binding-graph/
│   ├── patch-engine/
│   ├── preview-runtime/
│   ├── ai-context/
│   ├── tailwind-intelligence/
│   └── shared-types/
├── recipes/
│   ├── next-tailwind-shadcn.json
│   └── vite-react-tailwind.json
└── examples/
    ├── next-shadcn-demo/
    └── vite-tailwind-demo/
```

---

## 19. Example Patch Operations

## Replace Tailwind Class

```json
{
  "operation": "replaceTailwindClass",
  "file": "components/Hero.tsx",
  "nodeId": "jsx_123",
  "from": "py-20",
  "to": "py-32",
  "property": "paddingBlock",
  "scope": "selected-element",
  "confidence": "safe"
}
```

## Update CSS Variable

```json
{
  "operation": "updateCssVariable",
  "file": "src/app/globals.css",
  "variable": "--primary",
  "from": "221.2 83.2% 53.3%",
  "to": "24 95% 53%",
  "scope": "global-token",
  "confidence": "needs-review"
}
```

## Update CVA Variant

```json
{
  "operation": "updateCvaVariant",
  "file": "src/components/ui/button.tsx",
  "component": "Button",
  "variantGroup": "size",
  "variantKey": "lg",
  "from": "h-12 px-6 text-base",
  "to": "h-14 px-8 text-base",
  "confidence": "safe"
}
```

## Insert JSX Element

```json
{
  "operation": "insertJsxElement",
  "file": "src/components/Hero.tsx",
  "parentNodeId": "jsx_hero_content",
  "position": "before:h1",
  "element": {
    "tag": "p",
    "className": "mb-4 text-sm font-semibold uppercase tracking-wide text-primary",
    "children": "New label"
  },
  "confidence": "needs-review"
}
```

---

## 20. Final Product Vision

Fixma starts as a visual Tailwind patch editor for React apps.

Over time, it becomes a full visual editing layer for frontend source code.

The long-term version understands:

- Project structure
- Components
- Styles
- Tokens
- Props
- State
- Events
- Accessibility
- Layout
- Responsive behavior
- Patch history

The final promise remains simple:

> **Click it. Fix it. Ship it.**

Fixma should help users fix real UI faster while preserving the integrity of the codebase.
