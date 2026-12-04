/**
 * Blog entry ids look like "say-command/index" (directory-per-post layout).
 * Turn them into the slug used in /blog/<slug> URLs.
 */
export function blogSlug(id: string): string {
  return id.replace(/\/index$/, "").replace(/\//g, "--");
}

/** Card/hero photos available in /public, cycled so cards get varied art. */
export const FALLBACK_IMAGES = [
  "/mountains.jpg",
  "/default_card_image.jpg",
  "/green_leafs.jpg",
];

export function fallbackImage(id: string, index?: number): string {
  const i =
    index ??
    [...id].reduce((acc, ch) => (acc * 31 + ch.charCodeAt(0)) >>> 0, 7);
  return FALLBACK_IMAGES[i % FALLBACK_IMAGES.length];
}