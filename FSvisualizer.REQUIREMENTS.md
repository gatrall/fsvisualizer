# FSvisualizer Requirements

Updated: 2026-02-24
Repository: `https://github.com/gatrall/fsvisualizer`
Plan source of truth: `FSvisualizer.PLAN.md` (`Active`)

## 1) Intent
Provide a browser-based graph explorer for the Onshape FeatureScript standard library that supports:
- import/re-export dependency navigation,
- fast module lookup,
- selected-node inspection with direct links to docs and source,
- repeatable automated refresh/deploy with minimal manual work.

## 2) User flow contract
Local user flow:
1. `npm install`
2. `npm run index -- --root <PATH_TO_STDLIB>`
3. `npm run dev`
4. Open viewer and navigate graph/details.

Hosted user flow:
1. Open GitHub Pages URL.
2. Search/select modules, use controls, share URL for same state.

## 3) Indexing contract
Input:
- root directory containing FeatureScript `.fs` files.

Parsing:
- recurse all `*.fs`;
- strip `//` and `/* */` comments before regex matching;
- parse:
  - `import(path : "...", version : "...");`
  - `export import(path : "...", version : "...");`
- ignore version content.

Node output:
- `id`, `label`, `filePath`, `modulePath`
- `imports`, `reexports`
- resolved `importTargets`, `reexportTargets`
- `importCount`, `reexportCount`
- exported symbol list/count
- symbol usage heuristic (`symbolUsers`)
- source-link metadata (`sourceUrl`) when map is available
- style metadata:
  - `loc` (non-comment non-empty line count)
  - `functionCount` (best-effort `function NAME` count)
  - `isGenerated` (`*.gen.fs`)

Edge output:
- deduped `import`/`reexport` edges with stable IDs.

Output file:
- `public/graph.json`.

## 4) UI contract
Core graph:
- Cytoscape full-screen graph, pan/zoom/select, click node to focus.

Navigation panels:
- left sidebar:
  - search (id/label substring),
  - visible matches list,
  - view/layout/scope controls;
- right details:
  - selected node metadata and counts,
  - import/reexport lists (click to navigate),
  - exported symbols with usage highlighting.

Links:
- `Documentation:` links to `FsDoc/library.html#module-<module>.fs` (new tab).
- `Std Library:` links to Onshape element URL (new tab) when available.

View controls:
- view modes including selected hops, tree directions, hierarchy, full.
- layout modes: concentric, breadthfirst, COSE, circle.
- edge toggles, label toggle, fit/zoom controls.

Shareability:
- URL query params represent current state (node, view/layout, filters/toggles, viewport).
- opening shared URL restores equivalent state.

Optional styling controls:
- `Style by`:
  - none, fan-in, fan-out, exports, LOC, functions
- optional dim for generated (`.gen.fs`) nodes.
- legend for active metric scale.

## 5) Hosting/automation contract
Platform:
- GitHub Pages via GitHub Actions workflow:
  - `.github/workflows/deploy-pages.yml`.

Schedule:
- weekly Monday `09:17 UTC` plus manual and qualifying pushes.

Per-run behavior:
1. clone canonical mirror (`javawizard/onshape-std-library-mirror`, `without-versions`);
2. refresh Onshape element map (`tools/onshape-element-map.json`) from API;
3. regenerate `public/graph.json`;
4. build Vite app with base path;
5. deploy Pages artifact.

Required repo secrets:
- `ONSHAPE_ACCESS_KEY`
- `ONSHAPE_SECRET_KEY`

## 6) Known limitations
- parser is regex-based (not a full FeatureScript AST/parser);
- symbol usage is heuristic token matching on direct consumers;
- large-graph readability still depends on chosen mode/layout/filter controls.

## 7) Acceptance checks
- `npm run index -- --root <dir>` succeeds and writes `public/graph.json`;
- `npm run build` succeeds;
- `npm run dev` loads graph and supports node navigation;
- public Pages deployment succeeds on workflow run;
- docs/source links resolve for known modules when credentials/map are valid.
