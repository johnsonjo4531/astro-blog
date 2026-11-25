import sdk from "@stackblitz/sdk";

// /**
//  * Call once after the page (or route) renders.
//  * Finds every [data-stackblitz] div and mounts a project into it.
//  */
// async function hydrateStackBlitz(root = document) {
//   const nodes = root.querySelectorAll("[data-stackblitz]");
//
//   // Stagger so you don't fire 12 concurrent createProject() calls on load.
//   const queue = [...nodes];
//   const CONCURRENCY = 3;
//
//   async function worker() {
//     while (queue.length) {
//       const el = queue.shift();
//       try {
//         await mountOne(el);
//       } catch (err) {
//         console.error("[stackblitz-hydrate] failed", err);
//         el.innerHTML = '<p style="color:red">Failed to load demo.</p>';
//       }
//     }
//   }
//
//   await Promise.all(Array.from({ length: CONCURRENCY }, worker));
// }

async function mountOne(el: HTMLElement) {
  const raw = decodeURIComponent(el.dataset.stackblitz ?? "");
  const project = JSON.parse(raw);

  // Optional: show a title bar above the iframe
  const title = el.dataset.title;
  if (title) {
    const heading = document.createElement("h4");
    heading.textContent = title;
    el.parentNode?.insertBefore(heading, el);
  }

  sdk.embedProject(el, project);
}

function hydrateStackBlitzLazy(root = document) {
  const targets = root.querySelectorAll("[data-stackblitz]");
  if (!targets.length) return;

  const io = new IntersectionObserver(
    async (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        if (!(entry.target instanceof HTMLElement)) continue;
        io.unobserve(entry.target); // mount once
        await mountOne(entry.target);
      }
    },
    { rootMargin: "200px" }, // start loading slightly before visible
  );

  targets.forEach((el) => io.observe(el));
}

function listenHydrateLazy() {
  if (typeof document !== "undefined") {
    document.addEventListener("DOMContentLoaded", () => {
      hydrateStackBlitzLazy();
    });
  }
}

listenHydrateLazy();
