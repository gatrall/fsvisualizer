import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { resolve, join } from "node:path";

const source = JSON.parse(readFileSync(new URL("./public-stdlib-source.json", import.meta.url), "utf8"));
if (source.repository !== "https://github.com/h0witzer/Onshape-Standard-Library-Mirror-2-Electric-Boogaloo" ||
    !/^[a-f0-9]{40}$/.test(source.commit) || !/^\d+$/.test(source.version)) {
  throw new Error("Invalid pinned standard-library source");
}
const run = (command, args) => execFileSync(command, args, { encoding: "utf8" }).trim();
const workdir = mkdtempSync(join(tmpdir(), "fsvisualizer-"));
const output = resolve("public/graph.json");
const stagedOutput = `${output}.new`;
try {
  // Fetch the exact public source snapshot. No Onshape API calls, credentials,
  // source-map refresh, or execution of anything from the mirror.
  run("git", ["init", "-q", workdir]);
  run("git", ["-C", workdir, "remote", "add", "origin", `${source.repository}.git`]);
  run("git", ["-C", workdir, "fetch", "--depth=1", "origin", source.commit]);
  run("git", ["-C", workdir, "checkout", "--detach", "--quiet", "FETCH_HEAD"]);
  const sha = run("git", ["-C", workdir, "rev-parse", "HEAD"]);
  const subject = run("git", ["-C", workdir, "log", "-1", "--format=%s"]);
  if (sha !== source.commit || subject !== `Standard library ${source.version}`) {
    throw new Error(`Mirror commit/version mismatch: ${sha} (${subject})`);
  }
  const graphPath = join(workdir, "graph.json");
  execFileSync("npm", ["run", "index", "--", "--root", workdir, "--out", graphPath], { stdio: "inherit" });
  const graph = JSON.parse(readFileSync(graphPath, "utf8"));
  const { nodes, edges } = graph.elements;
  const ids = new Set(nodes.map(node => node.data.id));
  if (nodes.length < 200 || edges.length === 0 || ids.size !== nodes.length ||
      edges.some(({ data }) => !ids.has(data.source) || !ids.has(data.target)) ||
      nodes.some(({ data }) => data.sourceUrl !== undefined) ||
      !nodes.some(({data}) => data.id === "query.fs" && data.exports.includes("qCreatedBy"))) {
    throw new Error("Graph failed public snapshot validation (coverage, edge targets, direct links or query.fs example)");
  }
  // Preserve the graph schema without publishing the build machine's absolute
  // scratch path. This version reflects the mirror commit, not a live workspace.
  graph.root = "standard-library";
  graph.source = source;
  writeFileSync(stagedOutput, JSON.stringify(graph, null, 2) + "\n");
  renameSync(stagedOutput, output);
  console.log(`Verified library ${source.version} @ ${sha}: ${nodes.length} nodes, ${edges.length} edges`);
} finally {
  rmSync(workdir, { recursive: true, force: true });
  rmSync(stagedOutput, { force: true });
}
