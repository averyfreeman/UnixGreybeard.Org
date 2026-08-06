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

- Articles are read from the read-only git submodule at `content/articles/`.
- Project profiles are read from `projects/`; drop a `.md` or `.mdx` file there with the same frontmatter shape as the existing five profiles.
- Article `Tags` frontmatter is aggregated at build/dev time for the Articles tag cloud and filter.
- Relative article attachments are served through the constrained `/article-assets/` route.

Do not edit files under `content/` from this parent project.

The local `.gitmodules` entry points at the sibling bare repository
`../Create_google_takeout_pipeline_in_python.git`. Replace that URL with the
content repository's hosted remote before publishing this website repository.
Fresh local checkouts can initialize it with:

```sh
git submodule update --init --recursive
```

## Design references

Saved viewport captures of omp.sh and the public GitHub profile live in `docs/references/`. Carousel UX tradeoffs are documented in `docs/CAROUSEL_UX.md`; word-cloud alternatives are documented in `WORD_CLOUD_IDEAS.md`.
