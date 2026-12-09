#!/usr/bin/env bash
# Regenerate resolution-optimized card thumbnails in public/cards/.
#
# Card components (Card.astro, ExperimentCard.astro) render images at roughly
# 410x170 CSS px with object-fit: cover, so a 960px-wide variant covers 2x
# retina displays while staying tiny next to the 3840px originals. The
# originals in public/ are left untouched: they are still served full-size for
# blog post headers and experiment write-ups.
#
# Sources picked up automatically:
#   - every public/*_card.png
#   - the fallback photos listed in src/lib/paths.ts (FALLBACK_IMAGES)
#   - any local "image:" path in content frontmatter (src/data/**)
#
# Re-run after adding new card art:  bash scripts/optimize-cards.sh
set -euo pipefail

cd "$(dirname "$0")/.."

WIDTH=960
OUT=public/cards
mkdir -p "$OUT"

mapfile -t sources < <(
  {
    compgen -G 'public/*_card.png'
    printf '%s\n' \
      public/mountains.jpg \
      public/default_card_image.jpg \
      public/green_leafs.jpg
    grep -rhE '^image: /' src/data/ 2>/dev/null |
      sed -E 's|^image:[[:space:]]*/|public/|'
  } | sort -u
)

for src in "${sources[@]}"; do
  if [ ! -f "$src" ]; then
    echo "skip (missing): $src"
    continue
  fi
  base=$(basename "$src")
  case "$base" in
    *.png)
      magick "$src" -resize "${WIDTH}x" -strip "$OUT/$base"
      ;;
    *.jpg | *.jpeg)
      magick "$src" -resize "${WIDTH}x" -strip -quality 82 "$OUT/$base"
      ;;
    *)
      echo "skip (unsupported format): $src"
      continue
      ;;
  esac
  printf '%-40s -> %s (%s)\n' \
    "$src" "$OUT/$base" "$(du -h "$OUT/$base" | cut -f1)"
done