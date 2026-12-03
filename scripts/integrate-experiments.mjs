// Integrates Vite-generated static experiments into Astro's dist/ directory.
//
// Astro owns dist/ (it cleans and writes into it during `astro build`).
// Vite owns .generated/ (it writes the multi-page experiment build there).
// This script merges the two outputs:
//
//   - .generated/assets/                    -> dist/assets/
//   - .generated/experiments-static/<name>/ -> dist/experiments/<name>/
//
// so the experiments are served at /experiments/<name>/. It never deletes
// or overwrites files that Astro produced — only hashed asset files, which
// are named uniquely by Vite and never collide with Astro output.
//
// Run after `build:astro`:
//   node scripts/integrate-experiments.mjs

import { cpSync, existsSync, mkdirSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const generatedDir = path.join(root, ".generated");
const distDir = path.join(root, "dist");

if (!existsSync(generatedDir)) {
  console.error(
    `Error: missing Vite build output at ${path.relative(root, generatedDir)}/.\n` +
      `Run \`npm run build:experiments\` (or \`npm run build\`) first.`
  );
  process.exit(1);
}

if (!existsSync(distDir)) {
  console.error(
    `Error: missing Astro build output at ${path.relative(root, distDir)}/.\n` +
      `Run \`npm run build:astro\` (or \`npm run build\`) first.`
  );
  process.exit(1);
}

const topLevel = readdirSync(generatedDir);
if (topLevel.length === 0) {
  console.error(
    `Error: ${path.relative(root, generatedDir)}/ is empty.\n` +
      `The Vite build did not emit any experiments.`
  );
  process.exit(1);
}

// Warn (but do not fail) on top-level entries that would suggest the Vite
// build layout changed unexpectedly.
const unexpected = topLevel.filter(
  (entry) => !["experiments-static", "assets"].includes(entry)
);
if (unexpected.length > 0) {
  console.warn(
    `Note: unexpected top-level entries in .generated/ (will still be copied):\n` +
      unexpected.map((e) => `  - ${e}`).join("\n")
  );
}

const generatedExperiments = path.join(generatedDir, "experiments-static");
if (!existsSync(generatedExperiments)) {
  console.error(
    `Error: missing experiment build at ${path.relative(root, generatedExperiments)}/.\n` +
      `The Vite build did not emit any experiments.`
  );
  process.exit(1);
}

const generatedAssets = path.join(generatedDir, "assets");
if (existsSync(generatedAssets)) {
  cpSync(generatedAssets, path.join(distDir, "assets"), {
    recursive: true,
    force: true,
  });
  console.log("Copied .generated/assets -> dist/assets");
}

const distExperiments = path.join(distDir, "experiments");
mkdirSync(distExperiments, { recursive: true });

const names = readdirSync(generatedExperiments)
  .filter((name) => !name.startsWith("."))
  .sort();

for (const name of names) {
  cpSync(path.join(generatedExperiments, name), path.join(distExperiments, name), {
    recursive: true,
    force: true,
  });
  console.log(`Copied .generated/experiments-static/${name} -> dist/experiments/${name}`);
}

console.log("Experiment integration complete.");
