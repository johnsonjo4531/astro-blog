Rebuild base design system and About Me page to match art direction

- Global light/dark design tokens, shared shell (nav + footer), React Font Awesome icons + theme toggle
- Home page hero: serif "John Johnson II", diagonal-clipped mountains.jpg, CTAs, Build/Learn/Share/Explore stats row

Complete blog list, blog post, and portfolio redesign to match art direction

- Blog list: "Thoughts & Articles" header, search box, category filter chips, responsive card grid with client-side filtering
- Blog post: back link, tag pills, hero image, meta row with reading time, sticky TOC sidebar with scrollspy, prose styling
- Portfolio: "My Work" header, type filter chips, project cards with icon badges
- Shared: FaIcon.astro (Font Awesome in Astro templates), slug/image/category helpers, global FA icon sizing
- Terminal cleanup: removed debug console.log in Nim game component, silenced KaTeX strict-mode warnings via config
- Verified light + dark themes and mobile layout; full build and dev server clean; retaken home light/dark screenshots

Match blog UI to the art direction across all pages (light + dark)

- Global: bold sans headings, non-italic tagline, 1280px container, near-white light tokens, nav links beside the brand, outline hexagon brand mark, theme icon shows the active theme, Astro dev toolbar disabled for clean captures
- Home: angled mask-gradient fade dissolving the hero photo diagonally into the text side
- Blog post: full-width banner header with faded hero photo and dark-mode scrim
- Footer switched to the sans-serif stack for site-wide typography consistency
- Fixed heading-less posts rendering in the narrow TOC column (single-column fallback when there's no TOC)
- Added section headings to the Asymptotic Notation and Bookmarklet posts, fixed the bookmarklet post's broken IIFE link, and restyled its `<h6>` warning as a blockquote callout
- Verified all 8 page/theme captures against the art-direction composites; search, filters, theme toggle, mobile layout, and full build verified
