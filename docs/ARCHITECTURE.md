# Front-End Practices

This project uses Next.js 16 App Router, React Server Components, TypeScript strict mode, MDX, Tailwind CSS 4, daisyUI 5, ESLint, Prettier, and Playwright.

## Next.js 16 App Router

- Read the relevant file in `node_modules/next/dist/docs/` before changing routing, data fetching, caching, config, proxy, or Server Actions.
- Keep routes in `app/`; do not add Pages Router files.
- Treat `params` and `searchParams` as promises in pages, layouts, and handlers.
- Use Turbopack defaults through `next dev` and `next build`; only opt into webpack for a documented incompatibility.
- Prefer `next/image`, `next/font`, and framework metadata APIs over ad hoc browser-only code.

## React Server Components

- Components are Server Components by default.
- Add `"use client"` only for hooks, browser APIs, or interactive event handling.
- Keep client boundaries small and push them to leaf components.
- Do not pass non-serializable props from Server Components into Client Components.

## Server Actions

- Put mutating actions behind explicit `"use server"` boundaries.
- Validate action input with a schema before mutation.
- Return typed state that callers can render without guessing.
- Use `updateTag()` or `revalidateTag()` for cache invalidation when cached data changes.

## MDX

- Use `@next/mdx` for local `.md` and `.mdx` rendering.
- Keep global MDX component mappings in `mdx-components.tsx`.
- Treat `content/articles/` as a read-only private submodule source.
- Treat `content/pipeline/` as a read-only public pipeline submodule; the site does not execute its Python code.
- Keep editable project profiles under the top-level `projects/` directory.
- MDX components should be accessible by default and avoid layout-breaking raw HTML.

## DaisyUI and Tailwind

- **Highly prefer global proliferation for UX, theme, palettes, layout**
- Ensure consistent theming and global theme files for palettes, typography, other visual elements.
- Use daisyUI semantic colors and custom Catppuccin themes instead of fixed Tailwind palette colors.
- Scope visual elements to smaller segments of the site, such as pages, sections, functions, or UI elements **only if architecturally or functionally necessary.**
- When UI scoping, prioritize small, reproducible, easily tested and edited changes.

## TypeScript Strict Mode

- Keep public data shapes explicit.
- Avoid `any`; use `unknown` at trust boundaries and narrow it.
- Prefer small named types near their use unless they become shared contracts.
- Keep `tsc --noEmit` passing before handoff.

## Playwright

- Put end-to-end specs under `tests/e2e/`.
- Prefer role and label locators over CSS selectors.
- Test user-visible behavior, not implementation details.
- Keep smoke tests fast; add deeper tests only for important workflows.

## Accessibility

- Maintain a sensible heading order.
- Use semantic links and buttons.
- Give icon-only controls an `aria-label`.
- Provide meaningful image alt text, or empty alt text for decorative images.
- Verify keyboard reachability for new interactive UI.

## Performance

- Do not add client bundles for static content.
- Use explicit cache boundaries for expensive stable reads.
- Avoid importing server-only modules into client components.
- Keep page-level layouts simple; extract repeated UI after patterns appear.
