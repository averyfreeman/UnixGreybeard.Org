# UnixGreybeard Dot Org

A Next.js 16 App Router site for Avery Freeman's Markdown/MDX articles and pinned projects. The interface uses Tailwind CSS 4, daisyUI 5, Catppuccin Mocha/Frappe themes, and locally packaged Fontsource families.

## Development

```sh
pnpm install
pnpm dev
```

Open http://localhost:3000. Before handoff, run:

```sh
pnpm lint
pnpm typecheck
pnpm build
pnpm test:e2e
```

## Content

- Articles are read from the private, read-only git submodule at `content/articles/`.
- The public Python/Airflow project is available separately at `content/pipeline/`.
- Project profiles are read from `projects/`; drop a `.md` or `.mdx` file there with the same frontmatter shape as the existing five profiles.
- Article `Tags` frontmatter is aggregated at build/dev time for the Articles tag cloud and filter.
- Relative article attachments are served through the constrained `/article-assets/` route.

Do not edit files under `content/` from this parent project.

The `.gitmodules` entries point at the hosted pipeline and private article
repositories. A checkout needs GitHub access to the private article repository.
After authenticating, initialize both submodules with:

```sh
git submodule update --init --recursive
```

## Design references

Saved viewport captures of omp.sh and the public GitHub profile live in `docs/references/`. Carousel UX tradeoffs are documented in `docs/CAROUSEL_UX.md`; word-cloud alternatives are documented in `WORD_CLOUD_IDEAS.md`.
