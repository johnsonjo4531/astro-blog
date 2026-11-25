/**
 * remark-stackblitz.js
 *
 * Transforms fenced code blocks that carry the `stackblitz` meta keyword into
 * an HTML node ready for client-side hydration.
 *
 * Author syntax (in your .md files):
 *
 *   ```jsx stackblitz template=react file=src/App.jsx
 *   import React from 'react';
 *   export default function App() { return <h1>Hi</h1>; }
 *   ```
 *
 * Recognised meta tokens (space-separated, order doesn't matter):
 *   stackblitz              — required opt-in marker
 *   template=react|vue|…    — StackBlitz template (default: 'javascript')
 *   file=path/to/file       — path inside the virtual project (default: auto)
 *   title="..."             — quoted title shown above the embed
 *   viewMode=preview        — initial editor/preview mode
 */

const DEFAULT_TEMPLATE = "javascript";
const FILENAME_BY_LANG = {
  jsx: "src/App.jsx",
  tsx: "src/App.tsx",
  javascript: "index.js",
  typescript: "index.ts",
  html: "index.html",
  vue: "src/App.vue",
};

function parseMeta(meta) {
  if (!meta) return null;

  const tokens = meta.match(/(?:\w+=("[^"]*"|\S+)|\w+)/g) || [];
  const flags = {};
  let hasStackblitz = false;

  for (const token of tokens) {
    if (token === "stackblitz") {
      hasStackblitz = true;
      continue;
    }
    const eq = token.indexOf("=");
    if (eq === -1) continue;
    const key = token.slice(0, eq);
    let value = token.slice(eq + 1);
    // strip surrounding quotes
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    flags[key] = value;
  }

  return hasStackblitz ? flags : null;
}

function defaultFilename(lang) {
  return FILENAME_BY_LANG[lang] ?? "index.js";
}

/**
 * @param {{ template?: string }} [userOptions]
 */
export function remarkStackblitz(userOptions = {}) {
  const defaultTemplate = userOptions.template ?? DEFAULT_TEMPLATE;

  return (tree) => {
    visitCode(tree);

    function visitCode(node) {
      if (!node.children) return;

      for (let i = node.children.length - 1; i >= 0; i--) {
        const child = node.children[i];

        // Recurse into containers first
        if ("children" in child && child.type !== "code") {
          visitCode(child);
          continue;
        }

        if (child.type !== "code") continue;

        const meta = parseMeta(child.meta);
        if (!meta) continue; // not a stackblitz block — leave it alone

        const template = meta.template ?? defaultTemplate;
        const filePath = meta.file ?? defaultFilename(child.lang);
        const title = meta.title ?? null;
        const viewMode = meta.viewMode ?? "split";

        // Build the declarative project object the SDK expects
        const project = {
          title: title ?? `Demo (${child.lang ?? "code"})`,
          template,
          files: { [filePath]: child.value },
          options: { initialPath: filePath, viewMode, compile: true },
        };

        // Replace the code node with a raw-HTML div carrying the config.
        // remark-rehype will pass this through as-is.
        const encoded = encodeURIComponent(JSON.stringify(project));

        node.children[i] = {
          type: "html",
          value: `<div class="stackblitz-embed" data-stackblitz="${encoded}"${
            title ? ` data-title="${escapeHtml(title)}"` : ""
          }>
  <div style="height:480px;display:flex;align-items:center;justify-content:center;color:#94a3b8;">
    Loading demo…
  </div>
</div>`,
        };
      }
    }
  };
}

function escapeHtml(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}
