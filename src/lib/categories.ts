/**
 * Presentation-only grouping of post tags into the filter categories shown
 * on the blog list page. Content frontmatter stays untouched; unknown tags
 * simply don't match any category chip (search still covers them).
 */
const CATEGORY_MAP: Record<string, string> = {
  programming: "Programming",
  javascript: "Programming",
  bash: "Programming",
  tts: "Programming",
  bookmarklets: "Programming",
  "asymptotic notation": "Programming",
  "big o": "Programming",
  "computational complexity": "Programming",

  math: "Math",
  algebra: "Math",
  combinatorics: "Math",
  logic: "Math",
  "set-theory": "Math",
  "number-systems": "Math",
  "additive-principle": "Math",
  "multiplicative-principle": "Math",

  games: "Games",
  puzzle: "Games",
  "nim games": "Games",
  "solved games": "Games",
  "theory of games": "Games",
  "poison positions": "Games",
};

export const CATEGORIES = ["Programming", "Math", "Games"];

export function categoriesFor(tags: string[]): string[] {
  const found = new Set<string>();
  for (const tag of tags) {
    const category = CATEGORY_MAP[tag.toLowerCase()];
    if (category) found.add(category);
  }
  return [...found];
}