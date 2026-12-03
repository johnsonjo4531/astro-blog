// Serves the Vite-built experiments during development.
//
// `npm run build:experiments` (part of `npm run build`) writes the standalone
// experiments into `.generated/`. In production these files are copied into
// `dist/` by `npm run build:integrate` and served statically (see
// scripts/integrate-experiments.mjs). Astro's dev server does not serve
// `dist/` or `.generated/` on its own, so this middleware serves the same
// built files at the same URLs in development:
//
//   /experiments/<name>/  -> .generated/experiments-static/<name>/index.html
//   /assets/<file>        -> .generated/assets/<file>
//
// Requests are served directly from `.generated/`, never from `public/`, and
// nothing here deletes or rewrites files. If the experiment build is missing
// (or the request does not match) we fall through to the normal pipeline,
// which renders a regular 404.
//
// Note: this file is discovered by Astro at dev-server startup; new files
// are picked up on the next request, changed files trigger a reload.

import { existsSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineMiddleware } from "astro:middleware";

const rootDir = fileURLToPath(new URL("../", import.meta.url));
const generatedDir = path.resolve(rootDir, ".generated");
const generatedExperimentsRoot = path.resolve(generatedDir, "experiments-static");
const generatedAssetsRoot = path.resolve(generatedDir, "assets");

const contentTypes = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".map": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".webp": "image/webp",
  ".mp3": "audio/mpeg",
  ".wav": "audio/wav",
  ".ogg": "audio/ogg",
  ".webm": "video/webm",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".eot": "application/vnd.ms-fontobject",
};

function contentTypeFor(filePath) {
  return contentTypes[path.extname(filePath).toLowerCase()] ?? "application/octet-stream";
}

function resolveInside(baseDir, relative) {
  const filePath = path.resolve(baseDir, relative);
  if (filePath !== baseDir && !filePath.startsWith(baseDir + path.sep)) return null;
  if (!existsSync(filePath)) return null;
  const stat = statSync(filePath);
  if (stat.isFile()) return filePath;
  // A directory resolves to its index.html (e.g. /experiments/<name>/).
  if (stat.isDirectory()) {
    const indexPath = path.join(filePath, "index.html");
    if (existsSync(indexPath) && statSync(indexPath).isFile()) return indexPath;
  }
  return null;
}

function serveFile(filePath) {
  return new Response(readFileSync(filePath), {
    status: 200,
    headers: {
      "content-type": contentTypeFor(filePath),
      "cache-control": "no-cache",
    },
  });
}

function decodePathname(pathname) {
  try {
    return decodeURIComponent(pathname);
  } catch {
    // Malformed percent-encoding: fall through to the normal pipeline.
    return null;
  }
}

export const onRequest = defineMiddleware(async ({ url }, next) => {
  // Decode first: the built files can contain spaces (e.g. "03 Chibi Ninja.mp3").
  // Decoding is safe here because resolveInside() rejects anything that
  // escapes the generated directories.
  const pathname = decodePathname(url.pathname);
  if (pathname === null) return next();

  // /experiments/<name>/ or /experiments/<name> (optionally with a subpath)
  const experimentMatch = /^\/experiments\/(?<name>[^/]+)(?<rest>\/.*)?$/.exec(pathname);
  if (experimentMatch) {
    const name = experimentMatch.groups?.name;
    const rest = experimentMatch.groups?.rest;
    if (name) {
      const relative = rest && rest !== "/" ? rest.slice(1) : "index.html";
      const filePath = resolveInside(generatedExperimentsRoot, path.join(name, relative));
      if (filePath) return serveFile(filePath);
    }
    return next();
  }

  // Generated assets under /assets/ (hashed JS/CSS/fonts/media)
  if (pathname === "/assets" || pathname.startsWith("/assets/")) {
    const relative = pathname.replace(/^\/assets\/?/, "");
    const filePath = resolveInside(generatedAssetsRoot, relative);
    if (filePath) return serveFile(filePath);
    return next();
  }

  return next();
});
