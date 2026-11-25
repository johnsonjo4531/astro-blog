// vite.config.mjs
import { defineConfig } from "vite";
import { globSync } from "node:fs"; // or use tinyglobby / fast-glob
import path from "node:path";

const entries = Object.fromEntries(
  globSync("experiments-static/*/index.html").map((f) => [path.dirname(f), f]),
);

export default defineConfig({
  root: ".",
  build: {
    rollupOptions: {
      input: entries, // Record<string, string>
    },
  },
});