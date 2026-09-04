# AGENTS.md

## Astro Project Guidelines

This is an Astro project.

Use Astro Docs MCP for all Astro-specific questions, especially routing, content collections, MD/MDX, islands, integrations, config, SSR/static output, and deployment.

Astro Docs MCP:

- https://mcp.docs.astro.build/mcp

Conventions:

- Use `.astro` for pages, layouts, and static components.
- Use `.md` for normal articles.
- Use `.mdx` only when JSX/components are required.
- Put content collections in `src/content/`.
- Put reusable components in `src/components/`.
- Put layouts in `src/layouts/`.
- Keep client-side JavaScript minimal.
- Prefer static rendering over client hydration.
- Avoid unnecessary React/Vue/Svelte islands.
- Check official Astro docs before changing `astro.config.mjs`.

Before finishing, run the project’s build command and fix errors.

## Design Direction

Design quality is a functional requirement, not optional polish. Every frontend change must feel intentional, contemporary, and editorially composed.

Use the visual principles of OpenAI's public articles, research pages, and blog as the primary reference: confident typography, disciplined grids, generous whitespace, strong content hierarchy, restrained color, and precise interaction details. Borrow the principles and level of craft, not exact page layouts, branding, or proprietary assets.

The desired character is:

- Editorial rather than dashboard-like
- Minimal but not generic or unfinished
- Calm, intelligent, and technically credible
- Spacious without wasting screen real estate
- Expressive through typography, proportion, imagery, and rhythm rather than decorative effects

Before implementing a page or major component, identify its visual idea. A page should have at least one deliberate signature choice—such as a strong typographic opening, an editorial grid, art-directed imagery, an offset composition, or a distinctive divider rhythm—while remaining coherent with the rest of the site.

## Layout & Composition

- Build layouts on a consistent responsive grid with stable alignment between the header, title, metadata, body, media, and footer.
- Use generous outer margins and vertical spacing to create hierarchy. Repetition should follow a clear spacing rhythm rather than arbitrary gaps.
- Keep long-form body text at a comfortable reading width, generally `65–75ch`. Allow titles, lead text, diagrams, tables, and important media to use wider or full-bleed treatments when that improves the composition.
- Prefer editorial composition over a collection of boxed cards. Use whitespace, rules, typography, and alignment as the primary grouping tools.
- Deliberate asymmetry is welcome on larger screens, but the reading order must remain obvious and collapse cleanly on mobile.
- Large hero typography is allowed when it creates meaningful hierarchy; avoid empty, oversized hero sections that push useful content below the fold.
- Mobile is a designed state, not a compressed desktop layout. Reconsider type scale, spacing, navigation, media crops, and stacking at narrow widths.

## Typography

- Typography should carry most of the visual identity. Use a clear display/body/metadata hierarchy and a restrained number of weights and sizes.
- Use a zero-request, platform-aware font stack. Favor characterful local faces first, then closely matched high-coverage system fonts for Chinese and Latin; accept small platform differences instead of downloading fonts at runtime.
- Use serif type as an editorial accent for display titles, major article headings, content titles, and quotations. Keep body copy, navigation, metadata, controls, tables, and other functional UI in sans serif so hierarchy remains clear and technical content stays easy to scan.
- Choose serif and sans-serif fallbacks with compatible proportions and restrained weights. Quotations should remain italic; allow style synthesis only within quotations when a CJK font has no native italic face. Avoid global synthetic italics, cramped tracking, or decorative serif type in dense interface copy.
- Do not bundle web fonts or introduce requests to Google Fonts or another font CDN unless the user explicitly asks for hosted fonts. Font loading must not delay first render or increase the initial payload.
- For code, prefer locally installed ligature fonts in this order: `Maple Mono NF CN`, `Maple Mono`, `Cascadia Code`, `Fira Code`, and `JetBrains Mono`. Keep high-coverage CJK monospace and platform monospace fallbacks, and preserve CSS ligature features where the selected font supports them.
- Never claim pixel-identical typography across devices without a hosted font. Judge the stack by visual compatibility, script coverage, metrics, and graceful fallback.
- Favor confident, tightly composed headings and highly readable body copy. Tune line height, measure, tracking, and paragraph spacing deliberately.
- Use sentence case by default. Reserve uppercase and wide letter spacing for short labels, kickers, and metadata.
- Preserve correct Chinese and Latin mixed-script typography. Avoid cramped Chinese line height, awkward forced letter spacing, and unexplained font changes.
- Use monospace only for code, commands, technical identifiers, and small functional labels where appropriate.

## Color, Surfaces & Imagery

- Start from a warm white/off-white and near-black neutral system, with restrained grays for hierarchy. Dark mode should feel designed independently, not mechanically inverted.
- Use accent color sparingly and with semantic or editorial purpose. Do not add color merely to make a page feel more designed.
- Maintain accessible contrast for text, controls, focus states, code, and muted metadata.
- Prefer flat surfaces, fine dividers, tonal sections, and subtle state changes. Shadows should be rare and soft; elevation must communicate hierarchy.
- Images, diagrams, and illustrations should be art-directed: use intentional aspect ratios, crops, captions, placement, and responsive behavior. Do not use generic stock imagery or decorative filler.
- Reuse design tokens from `src/styles/theme.css`; add new tokens only when they represent a recurring semantic decision across light and dark themes.

## Interaction & Motion

- Interactions should feel immediate, quiet, and precise. Hover and focus states must improve affordance without causing layout shift.
- Use motion only to clarify navigation, state change, hierarchy, or continuity. Favor short fades, reveals, and small positional transitions.
- Respect `prefers-reduced-motion`, keyboard navigation, visible focus, and touch target sizing.
- Do not hide essential content or controls behind hover-only behavior.

## Visual Anti-Patterns

Avoid:

- Generic template output or a page that looks like unstyled documentation
- Dashboard/SaaS landing-page conventions when the content calls for an editorial layout
- Card grids for every content type, excessive pills, floating rounded containers, and repeated boxed sections
- Colorful gradients, glassmorphism, neon glows, heavy shadows, and ornamental blur
- Arbitrary oversized headings, excessive border radii, decorative icons, and animation without narrative purpose
- Copying OpenAI logos, exact branded compositions, or proprietary visual assets
- Visual noise that competes with reading, scanning, or technical content

## Component & Icon Rules

- Prefer semantic HTML and accessible markup.
- Keep components small and reusable.
- Use Tailwind utility classes directly when reasonable.
- Avoid deeply nested component abstractions.
- Use `lucide-astro` for all icons.
- Keep icon usage minimal, visually consistent, and functional. Do not use icons as decoration when text is clearer.
- Reuse established primitives and tokens before introducing one-off values, but do not force every section into the same component shape.

## Content & Performance

- Optimize for fast static page loads.
- Prefer local assets when practical.
- Avoid large client-side dependencies.
- Keep CSS lightweight and predictable.
- Preserve good typography and reading width.
- Keep all site-owned interface copy available in Simplified Chinese and English through the shared localization components and language state. This includes navigation, controls, page introductions, dates, search feedback, accessibility labels, and article-adjacent UI.
- Do not automatically translate author-written titles, descriptions, tags, article bodies, or documentation content. Preserve them exactly as authored unless the user explicitly requests a translated edition.
- Set the collection `language` frontmatter field when authored content is not Simplified Chinese; it defaults to `zh-CN` and must describe the content itself, independently of the interface language.
- Keep each authored translation as its own content entry and connect versions with the same optional `translationKey`. A key may contain at most one `zh-CN` entry and one `en` entry; entries without a key remain standalone content.
- When a paired translation exists, the shared language control should navigate to that version. When no translation exists, preserve the current article and switch only the site-owned interface copy.
- Implement interface language switching with static HTML, CSS, and minimal framework-free JavaScript. Persist the preference locally, update the document language and metadata, and avoid duplicating content routes solely for UI translation.

## Frontend Workflow & Quality Bar

- Inspect the existing page, neighboring components, and shared styles before changing UI. Preserve useful visual language while improving weak or generic areas.
- For substantial UI work, validate the result at representative mobile and desktop widths, in both light and dark themes when supported.
- Review the rendered page, not only the source code. Check hierarchy, alignment, line length, wrapping, spacing rhythm, image treatment, hover/focus states, and content density.
- Verify keyboard use and reduced-motion behavior for interactive changes.
- Do not call a design complete if it is merely functional. It should have a clear visual idea, polished responsive behavior, and no obvious placeholder treatment.
- Before finishing, run the project build and fix errors. Report warnings separately and do not treat a successful exit code as proof that the visual result is correct.
