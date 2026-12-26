# FeatureScript Standard Library Visualizer

**[Open the live graph viewer →](https://gatrall.github.io/fsvisualizer/)** (no installation or Onshape account required).

Explore Onshape's FeatureScript standard-library module dependencies, re-exports,
and exported symbols. Click a module to see its dependencies, use the reverse
tree to see which modules import it, or open the indexed source at the exact
mirror commit.

## Try it

1. Choose **Search matches only** in the View Mode selector.
2. Search for `qCreatedBy` to find the module exporting that symbol,
   select `query.fs`, then explore its **Exported Symbols**.
3. Choose the **Reverse Tree** preset to inspect consuming modules, or
   **Dependency Tree** to follow imports in the other direction.

The sidebar identifies the library version, exact source commit and graph
generation date. Current Onshape documentation is linked separately and may
describe a newer release. Symbol usage is inferred from direct import and
identifier matches; it is not a compiler-level call graph.

## Rebuild locally

Node.js 22+ and Git are required. The checked-in graph works out of the box.

```bash
npm ci
npm run dev
```

To regenerate the public graph and build the site locally:

```bash
npm run index:public
npx tsc --noEmit
VITE_BASE_PATH=/fsvisualizer/ npm run build
VITE_BASE_PATH=/fsvisualizer/ npm run preview
```

The public build reads
[`tools/public-stdlib-source.json`](tools/public-stdlib-source.json), pins a
specific version of the maintained [community library mirror](https://github.com/h0witzer/Onshape-Standard-Library-Mirror-2-Electric-Boogaloo),
validates its Git commit and release-version message, and checks the generated
graph before replacing it. It uses no Onshape API keys, logins or live element
maps. The mirror replaces version tokens in source files with placeholders, so
the release number is recorded from the pinned commit rather than those tokens.
The application links to the exact snapshot's files rather than to a potentially
mismatched live Feature Studio. FeatureScript standard library code is MIT
licensed by PTC/Onshape (see the mirror's license).

## GitHub Pages updates

The deployment workflow rebuilds the graph and validates the app. Pull requests
build without deployment; only main-branch pushes or manual runs on main can
deploy. Enable the workflow and set Pages source to GitHub Actions if necessary.
There is intentionally no scheduled rebuild of the same pinned snapshot. To
update the library, review a new mirror commit and its release number, change
the source lock, run the build above, and commit the regenerated graph. The live
site's banner reports the deployed version, not the version in this repository
if deployment has not yet occurred.

## Index your own files

```bash
npm run index -- --root /path/to/stdlib
npm run dev
```

This writes `public/graph.json`. A generic local graph may not have a recorded
source version. Optional `--onshape-map` support remains available for users who
have a separately verified element map matching their own checkout; it is not
used for the public build.

## Features

- Recursive `.fs` indexing and regex-based import/re-export parsing
- Search by module or exported symbol
- Interactive Cytoscape graph with pan/zoom, layouts and scoped views
- Clickable imports, re-exports, and exported symbols
- Dependency/reverse tree, folder hierarchy, and graph metrics
- Shareable URL navigation state
