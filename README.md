# UnixGreybeard Dot Org

I built [unixgreybeard.org](https://unixgreybeard.org) as a showcase because portfolios are boring. It's a place to browse the tools I build, the problems I write about, and the work still in progress. The home page pairs a DJ diploma with the motto "Because Everybody Needs A Hobby."

## Explore the site

- [Articles](https://unixgreybeard.org/articles) is the table of contents for my technical writing. Start with the latest posts or pick a topic from the tag cloud.
- [Showcase](https://unixgreybeard.org/showcase) collects engineering projects with screenshots, status, and links. There's a research tool for video transcripts, a set of interactive economic models, and a map of lobby funding.
- [Repos](https://unixgreybeard.org/repos) is a searchable catalog of my public GitHub repositories. Pinned repos appear first. You can filter the catalog by programming language.
- [Archive](https://unixgreybeard.org/archive) brings back posts from develmonk.com and the earlier VitePress site. You'll find old machine notes, Linux how-tos, and the occasional detour into audio gear.
- [Projects](https://unixgreybeard.org/projects) gives five pinned projects their own pages, with more room for details.

## Development

```sh
pnpm install
pnpm dev
```

Open http://localhost:3000. Before you hand off a change, run these checks.

```sh
pnpm lint
pnpm typecheck
pnpm build
pnpm test:e2e
```

## How the site works

The site uses the Next.js 16 App Router and exports static files to `out/`. GitHub Actions builds the site and deploys the export. The interface uses Tailwind CSS 4 and daisyUI 5. The theme switcher flips between Catppuccin Mocha and Frappé, and Fontsource supplies the local fonts.

Page routes live in `app/`. The carousels and theme switcher live in `components/` with the rest of the shared interface code. The `lib/` directory holds the code that prepares data for the pages. The project profiles live in `projects/` as Markdown or MDX. Use an existing profile as a frontmatter example when you add one.

## Design references

The [saved screenshots](docs/references/) show the omp.sh site and my public GitHub profile. [Carousel UX](docs/CAROUSEL_UX.md) covers carousel behavior. [Word cloud alternatives](WORD_CLOUD_IDEAS.md) records other ways to browse by topic.
