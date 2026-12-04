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
- Restyled the interactive Nim game to match the blog design (card, pills, stone circles, turn cards, result banners, themed controls) without changing its game logic
- Wired up card images for the Snake, Maze Solving, and Brick Breaker experiments via `image` frontmatter
- Fixed the Sudoku solver's `ReferenceError: dlxBoard is not defined` (undeclared variables in the bundle, exposed by strict-mode module loading)
- Added the Sudoku Solver (React Redo) experiment: two-column dashboard UI on the ported DLX engine, with solution tabs and solver statistics
- Restored arrow-key grid navigation and the "Download Input" export in the React Sudoku UI, matching the original's wrap rules and file format
- Categorized projects by AI involvement (ai-free / ai-assisted / ai-rewritten / ai-written) instead of internal/external, with filter chips and card chips per level
- Moved experiment data from yaml to markdown frontmatter with an empty body reserved for a hand-written writeup per project
- Added per-experiment writeup pages (/experiments/<slug>/writeup) in the blog post layout with View Project links; portfolio cards now open the writeup by default with explicit Write-up / View buttons
- Added technology tags per project (tags frontmatter), shown on portfolio cards and writeup banners
- Footer links now mirror the header nav: About (/), Blog, Portfolio
- Blog card tag chips are title-cased via CSS (display-only, frontmatter unchanged), with a display map for tags like JavaScript
- Added whole-site Pagefind search (astro-pagefind): header search icon opens a themed modal (Ctrl+K), indexing the Astro-rendered pages only; the blog page's instant card search is untouched
- Centered the Pagefind search icon within its header button and vertically aligned it with the theme toggle and nav links
- Sticky footer via flexbox (body min-height 100dvh, main grows) so it sits at the viewport bottom on short pages
- Fixed phantom 1px scrollbar caused by Pagefind's screen-reader live regions at the document bottom
- Added GitHub and LinkedIn icon links to the header action row and footer (new tab, aria-labeled)
- Fixed mobile header overflow: brand-to-links gap overridden on narrow screens; ≤480px breakpoint shrinks action icons so nothing scrolls horizontally (verified down to 320px)
- Verified all 8 page/theme captures against the art-direction composites; search, filters, theme toggle, mobile layout, and full build verified
