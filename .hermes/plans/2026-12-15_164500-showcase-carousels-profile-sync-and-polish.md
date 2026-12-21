# Plan: Showcase Reveal Tuning, GIF Slowdown, Profile Sync Fix, New Carousels & Polish

## Goal

Slow showcase reveal animations by 50% and showcase GIF playback by ~15%, fix GitHub profile/repo stat syncing so the sidebar reads live synced data, add "Developer Plugins" and "Terminal Utilities" carousels beneath the Showcase carousel, and apply centering, footer, and squirrel-icon polish to `UnixGreybeard.Org`.

---

## Answers to Your Questions

1. **Can we make the Showcase fade-in ~1/2 current speed?**
   Yes. `.reveal` in `app/styles/cards.css` currently transitions over `0.6s ease`. Adding a `.reveal-slow` modifier (`1.2s ease`) gives an exact 1/2-speed fade-in for Showcase, Developer Plugins, and Terminal Utilities without slowing down the rest of the site.

2. **Do we need to re-record the showcase GIFs to slow them down by ~15%?**
   **No.** All 5 showcase GIFs in `public/` use standard GIF89a Graphic Control Extension (`0x21 0xF9`) frame-delay headers:
   - `public/chicken-and-waffles.gif` — 68 frames, `12–13cs` → `14–15cs`
   - `public/owly.gif` — 96 frames, `12–13cs` → `14–15cs`
   - `public/plotly-econ-models.gif` — 68 frames, `12–13cs` → `14–15cs`
   - `public/progress-rocket.gif` — 68 frames, `12–13cs` → `14–15cs`
   - `public/lobbyists.gif` — 8 frames, `100cs` → `118cs`

   Patching those 2-byte little-endian centisecond delays by `round(delay / 0.85)` (~`1.1765×`) reduces frame rate by ~15% **100% losslessly** (zero re-encoding, zero palette degradation, zero re-recording).

3. **Why didn't `scripts/sync-profile.mjs` update your `following` (22) and `publicRepositories` (121)?**
   Two separate bugs:
   - **Sync script bug (`scripts/github-sync/profile-projection.js:74–91`)**: `mergeMissingGithubFields()` skips any key already present in `data/user-attributes.yaml` (`if (Object.hasOwn(current, field)) continue`). Once `followers: 6`, `following: 18`, and `publicRepositories: 57` were written on the first sync, subsequent runs of `pnpm sync-profile` printed `No missing GitHub profile fields to add.` and never updated live counts.
   - **Sidebar bug (`components/sidebar.tsx:84–88` & `app/layout.tsx:51–52`)**: `Sidebar` hardcodes `6 followers` and `17 following` in JSX instead of reading `data/user-attributes.yaml`, and `repoCount` comes from `data/repositories.js` (last synced `2026-12-10` with 120 repos).

   Fixing `mergeMissingGithubFields` to always refresh `NUMERIC_FIELDS` (`followers`, `following`, `publicRepositories`), reading `data/user-attributes.yaml` in `lib/profile.ts`, and running `pnpm sync-profile` + `pnpm sync-repos` resolves both permanently.

---

## Current Context & Assumptions

- **Repo**: `/Users/avery/build/frontend-smorgasboard/UnixGreybeard.Org` (Next.js `16.2.10`, React `19.2.4`, Tailwind `4.3.5`, DaisyUI `5.8.3`, `react-icons` `5.7.0`, `yaml` `2.9.1`).
- **Existing reveal engine**: `components/reveal-runtime.tsx` + `.reveal` / `.revealed` in `app/styles/cards.css`.
- **Installed icon library**: `react-icons` is already in `dependencies` and exports monochrome squirrel icons (`GoSquirrel` from `react-icons/go`, `VscSquirrel` from `react-icons/vsc`, `GiSquirrel` from `react-icons/gi`) that inherit `currentColor`.
- **Existing tests**:
  - Unit tests: `pnpm test` (`node --test --experimental-strip-types tests/unit/*.test.ts`)
  - E2E tests: `pnpm test:e2e` (`playwright test`, checks `tests/e2e/home.spec.ts` including `Project Showcase` region, vertical order of title → showcase → articles link, and zero horizontal overflow at `[1024, 800, 640, 400, 320]`).
  - Note: Keep `ShowcaseCarousel`'s heading `"Project Showcase"` and `aria-labelledby` intact so `tests/e2e/home.spec.ts` continues to pass.

---

## Architecture / Proposed Approach

Rather than duplicating 198 lines of carousel JSX three times, parameterize `ShowcaseCarousel` (`components/showcase-carousel.tsx`) with `title`, `description`, `sectionId`, `ctaHref`, `ctaLabel`, and `revealSpeed` props, then export two thin, named components (`DeveloperPluginsCarousel` and `TerminalUtilitiesCarousel`) backed by curated arrays in `lib/showcase.ts` pointing to verified `/repository-previews/*.webp` thumbnails. Fix profile sync in `scripts/github-sync/profile-projection.js` to always update numeric GitHub stats while preserving string overrides, and wire `data/user-attributes.yaml` into `Sidebar` via `lib/profile.ts`.

---

## Step-by-Step Tasks

### Task 1: Add `.reveal-slow` (1/2 Speed Reveal Modifier)

**Files**:
- `app/styles/cards.css`

**Edit**: Inside `@media (prefers-reduced-motion: no-preference)` in `app/styles/cards.css`, directly after `.reveal { ... }`, add:

```css
  .reveal.reveal-slow {
    transition:
      opacity 1.2s ease,
      transform 1.2s ease;
  }
```

**Verify**:
```bash
cd /Users/avery/build/frontend-smorgasboard/UnixGreybeard.Org && pnpm typecheck && pnpm lint
```
Expected: exit code `0`, no errors.

---

### Task 2: Losslessly Slow Showcase GIFs by ~15%

**Files**:
- Create `scripts/slow-gifs.py` (reusable utility; takes `--factor` and file paths, prints before/after frame delay stats)
- Update in-place:
  - `public/chicken-and-waffles.gif`
  - `public/lobbyists.gif`
  - `public/owly.gif`
  - `public/plotly-econ-models.gif`
  - `public/progress-rocket.gif`

**Code** (`scripts/slow-gifs.py`):

```python
#!/usr/bin/env python3
"""Losslessly scale GIF89a Graphic Control Extension frame delays."""

from __future__ import annotations

import argparse
import pathlib
import struct


def scale_gif_delays(path: pathlib.Path, factor: float) -> tuple[int, tuple[int, int], tuple[int, int]]:
    data = bytearray(path.read_bytes())
    if data[:6] not in (b"GIF87a", b"GIF89a"):
        raise ValueError(f"{path} is not a valid GIF")

    i = 13
    if data[10] & 0x80:
        i += 3 * (1 << ((data[10] & 7) + 1))

    before: list[int] = []
    after: list[int] = []

    while i < len(data):
        block = data[i]
        if block == 0x21:  # Extension
            label = data[i + 1]
            if label == 0xF9 and data[i + 2] == 4:
                old_delay = struct.unpack_from("<H", data, i + 4)[0]
                new_delay = max(2, min(65535, round(old_delay * factor)))
                struct.pack_into("<H", data, i + 4, new_delay)
                before.append(old_delay)
                after.append(new_delay)
            i += 2
            while i < len(data) and data[i] != 0:
                i += data[i] + 1
            i += 1
        elif block == 0x2C:  # Image Descriptor
            packed = data[i + 9]
            i += 10
            if packed & 0x80:
                i += 3 * (1 << ((packed & 7) + 1))
            i += 1  # LZW minimum code size
            while i < len(data) and data[i] != 0:
                i += data[i] + 1
            i += 1
        elif block == 0x3B:  # Trailer
            break
        else:
            break

    path.write_bytes(data)
    return len(before), (min(before), max(before)), (min(after), max(after))


def main() -> None:
    parser = argparse.ArgumentParser(description="Scale GIF frame delays losslessly.")
    parser.add_argument("--factor", type=float, default=1 / 0.85, help="Delay multiplier (default: 1/0.85 ≈ 1.1765 for ~15%% slower FPS)")
    parser.add_argument("files", nargs="+", type=pathlib.Path)
    args = parser.parse_args()

    for path in args.files:
        frames, old_range, new_range = scale_gif_delays(path, args.factor)
        print(f"{path.name}: {frames} frames, {old_range[0]}-{old_range[1]}cs -> {new_range[0]}-{new_range[1]}cs")


if __name__ == "__main__":
    main()
```

**Run & Verify**:
```bash
cd /Users/avery/build/frontend-smorgasboard/UnixGreybeard.Org && python3 scripts/slow-gifs.py \
  public/chicken-and-waffles.gif \
  public/lobbyists.gif \
  public/owly.gif \
  public/plotly-econ-models.gif \
  public/progress-rocket.gif
```
Expected output:
```text
chicken-and-waffles.gif: 68 frames, 12-13cs -> 14-15cs
lobbyists.gif: 8 frames, 100-100cs -> 118-118cs
owly.gif: 96 frames, 12-13cs -> 14-15cs
plotly-econ-models.gif: 68 frames, 12-13cs -> 14-15cs
progress-rocket.gif: 68 frames, 12-13cs -> 14-15cs
```
*(Important: run only once; do not re-run on already-scaled GIFs.)*

---

### Task 3: Fix GitHub Profile Sync & Wire Live Stats into Sidebar (TDD)

**Files**:
- Create `tests/unit/profile-sync.test.ts`
- Modify `scripts/github-sync/profile-projection.js`
- Modify `scripts/sync-profile.mjs`
- Create `lib/profile.ts`
- Modify `app/layout.tsx`
- Modify `components/sidebar.tsx`

**Step 3.1 (TDD — Write Failing Test)** in `tests/unit/profile-sync.test.ts`:

```ts
import assert from "node:assert/strict";
import test from "node:test";

import { mergeMissingGithubFields } from "../../scripts/github-sync/profile-projection.js";

test("mergeMissingGithubFields refreshes numeric stats while preserving manual string overrides", () => {
  const existing = {
    username: "averyfreeman",
    bio: "Custom bio override",
    followers: 6,
    following: 18,
    publicRepositories: 57,
  };
  const projected = {
    username: "averyfreeman",
    bio: "GitHub bio",
    followers: 6,
    following: 22,
    publicRepositories: 121,
  };

  const result = mergeMissingGithubFields(existing, projected);

  assert.equal(result.changed, true);
  assert.equal(result.github.bio, "Custom bio override");
  assert.equal(result.github.following, 22);
  assert.equal(result.github.publicRepositories, 121);
  assert.deepEqual(result.updatedFields, ["publicRepositories", "following"]);
});
```

Run `pnpm test` and confirm this test **fails** (because `following` remains `18`, `publicRepositories` remains `57`, and `updatedFields` is undefined).

**Step 3.2 (Implement Minimally)** in `scripts/github-sync/profile-projection.js`:

Replace `mergeMissingGithubFields` (lines 74–91) with:

```js
export function mergeMissingGithubFields(existingGithub, projectedGithub) {
  const current = isRecord(existingGithub) ? { ...existingGithub } : {}
  const additions = {}
  const updates = {}

  for (const field of SUPPORTED_GITHUB_FIELDS) {
    const value = projectedGithub?.[field]
    if (value === undefined || value === null || value === '') continue

    if (!Object.hasOwn(current, field)) {
      additions[field] = value
    } else if (NUMERIC_FIELDS.has(field) && current[field] !== value) {
      updates[field] = value
    }
  }

  return {
    github: { ...current, ...additions, ...updates },
    addedFields: Object.keys(additions),
    updatedFields: Object.keys(updates),
    changed: Object.keys(additions).length > 0 || Object.keys(updates).length > 0
  }
}
```

And in `scripts/sync-profile.mjs`, update the `return` and log line to include `updatedFields`:

```js
  return {
    document: { ...document, github: merged.github },
    addedFields: merged.addedFields,
    updatedFields: merged.updatedFields,
    changed: merged.changed
  }
```
and:
```js
  if (result.changed) {
    await writeFile(filePath, stringify(result.document), 'utf8')
    console.log(
      `Synced data/user-attributes.yaml (added: ${result.addedFields.length}, updated: ${result.updatedFields.length}).`
    )
  } else {
    console.log('GitHub profile attributes are already up to date.')
  }
```

Run `pnpm test` and confirm all unit tests **pass**.

**Step 3.3 (Create `lib/profile.ts`)**:

```ts
import fs from "node:fs";
import path from "node:path";

export interface ProfileStats {
  followers: number;
  following: number;
  publicRepositories: number;
}

const DEFAULT_STATS: ProfileStats = {
  followers: 6,
  following: 22,
  publicRepositories: 121,
};

function parseNumericField(raw: string, key: string, fallback: number): number {
  const match = raw.match(new RegExp(`^\\s*${key}:\\s*(\\d+)`, "m"));
  if (!match) return fallback;
  const parsed = Number.parseInt(match[1], 10);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export function getProfileStats(): ProfileStats {
  const attributesPath = path.join(
    process.cwd(),
    "data",
    "user-attributes.yaml",
  );
  if (!fs.existsSync(attributesPath)) return DEFAULT_STATS;

  try {
    const raw = fs.readFileSync(attributesPath, "utf8");
    return {
      followers: parseNumericField(raw, "followers", DEFAULT_STATS.followers),
      following: parseNumericField(raw, "following", DEFAULT_STATS.following),
      publicRepositories: parseNumericField(
        raw,
        "publicRepositories",
        DEFAULT_STATS.publicRepositories,
      ),
    };
  } catch {
    return DEFAULT_STATS;
  }
}
```
*(Note: uses zero runtime dependency on `yaml` which is currently in `devDependencies`, matching the existing pattern in `lib/repositories.ts:56–71`.)*

**Step 3.4 (Wire into `app/layout.tsx` and `components/sidebar.tsx`)**:
- In `app/layout.tsx`:
  - Import `getProfileStats` from `@/lib/profile`.
  - Read `const profileStats = getProfileStats();`
  - Compute `const repoCount = Math.max(getRepositoryCount(), profileStats.publicRepositories);`
  - Pass `followers={profileStats.followers}` and `following={profileStats.following}` to `<Sidebar />`.
- In `components/sidebar.tsx`:
  - Add `followers: number; following: number;` to `SidebarProps`.
  - Replace hardcoded `6` and `17` with `{followers}` and `{following}` (keeping `data-count={String(followers)}` and `data-count={String(following)}`).
  - Also update line 45 `href: "https://x.com/unixgreybeard"` → `href: "https://twitter.com/unixgreybeard"`.

**Step 3.5 (Run Sync Scripts)**:
```bash
cd /Users/avery/build/frontend-smorgasboard/UnixGreybeard.Org && pnpm sync-profile
```
Expected: `Synced data/user-attributes.yaml (added: 0, updated: 2).` (updating `following: 22` and `publicRepositories: 121` from GitHub API).
Optionally also run `pnpm sync-repos` if Playwright Chromium is available to pull the 121st repo into `data/repositories.js`.

---

### Task 4: Parameterize `ShowcaseCarousel` & Add "Developer Plugins" and "Terminal Utilities" Carousels

**Files**:
- Modify `lib/showcase.ts`
- Modify `components/showcase-carousel.tsx`
- Create `components/developer-plugins-carousel.tsx`
- Create `components/terminal-utilities-carousel.tsx`
- Modify `app/page.tsx`

**Step 4.1 (`lib/showcase.ts`)**:
Extend `ShowcaseCategory` to include `"plugins" | "cli"`:

```ts
export type ShowcaseCategory =
  | "policy"
  | "engineering"
  | "publishing"
  | "plugins"
  | "cli";
```

Add two new exported prototype arrays using verified `/repository-previews/*.webp` thumbnails from `public/repository-previews/`:

```ts
export const DEVELOPER_PLUGIN_ITEMS: ShowcaseItem[] = [
  {
    slug: "codex-long-running-task-plugin",
    category: "plugins",
    title: "Codex Long-Running Task Plugin",
    tagline:
      "Helps Codex oversee tasks requiring multiple turns to build, with optional unattended mode.",
    location: "external",
    pathLabel: "averyfreeman/Codex-long-running-task-plugin",
    stack: ["Python", "Codex Plugin"],
    status: "live",
    thumbnail: "/repository-previews/averyfreeman--codex-long-running-task-plugin.webp",
    repoUrl: "https://github.com/averyfreeman/Codex-long-running-task-plugin",
  },
  {
    slug: "spec-kit-codex-plugin",
    category: "plugins",
    title: "Spec Kit Codex Plugin",
    tagline:
      "Codex plugin integrating Spec Kit specification-driven development workflows.",
    location: "external",
    pathLabel: "averyfreeman/spec-kit-codex-plugin",
    stack: ["Go", "Codex Plugin", "Spec Kit"],
    status: "live",
    thumbnail: "/repository-previews/averyfreeman--spec-kit-codex-plugin.webp",
    repoUrl: "https://github.com/averyfreeman/spec-kit-codex-plugin",
  },
  {
    slug: "codex-spit-roast-plugin",
    category: "plugins",
    title: "Codex Spit-Roast Plugin",
    tagline:
      "Adversarial code review and critique plugin for Codex workflows.",
    location: "external",
    pathLabel: "averyfreeman/codex-spit-roast-plugin",
    stack: ["Codex Plugin"],
    status: "in-progress",
    thumbnail: "/repository-previews/averyfreeman--codex-spit-roast-plugin.webp",
    repoUrl: "https://github.com/averyfreeman/codex-spit-roast-plugin",
  },
  {
    slug: "plugin-audit",
    category: "plugins",
    title: "Plugin Audit",
    tagline:
      "Evidence-backed Codex plugin subscription audit and paywall guard.",
    location: "external",
    pathLabel: "averyfreeman/Plugin-Audit",
    stack: ["Python", "Codex Plugin"],
    status: "live",
    thumbnail: "/repository-previews/averyfreeman--plugin-audit.webp",
    repoUrl: "https://github.com/averyfreeman/Plugin-Audit",
  },
  {
    slug: "codex-mcp-for-ubuntu",
    category: "plugins",
    title: "Codex MCP for Ubuntu",
    tagline:
      "MCP server for Ubuntu OS control, extended for Codex with fixed dependencies.",
    location: "external",
    pathLabel: "averyfreeman/codex-mcp-for-ubuntu",
    stack: ["Python", "MCP", "Codex"],
    status: "live",
    thumbnail: "/repository-previews/averyfreeman--codex-mcp-for-ubuntu.webp",
    repoUrl: "https://github.com/averyfreeman/codex-mcp-for-ubuntu",
  },
  {
    slug: "nu-plugin-ipscan",
    category: "plugins",
    title: "nu_plugin_ipscan",
    tagline:
      "Rust ARP local-network discovery tool and Nushell 0.115.1 plugin.",
    location: "external",
    pathLabel: "averyfreeman/nu_plugin_ipscan",
    stack: ["Rust", "Nushell Plugin"],
    status: "live",
    thumbnail: "/repository-previews/averyfreeman--nu_plugin_ipscan.webp",
    repoUrl: "https://github.com/averyfreeman/nu_plugin_ipscan",
  },
];

export const TERMINAL_UTILITY_ITEMS: ShowcaseItem[] = [
  {
    slug: "ansipath",
    category: "cli",
    title: "ansipath",
    tagline:
      "Go-native binary printing each $PATH entry on its own line in rainbow ANSI colors with path management helpers.",
    location: "external",
    pathLabel: "averyfreeman/ansipath",
    stack: ["Go", "CLI", "ANSI"],
    status: "live",
    thumbnail: "/repository-previews/averyfreeman--ansipath.webp",
    repoUrl: "https://github.com/averyfreeman/ansipath",
  },
  {
    slug: "git-shed",
    category: "cli",
    title: "git-shed",
    tagline:
      "Audit Git checkouts, publish reviewed work, and move recoverable checkouts to Trash in batches.",
    location: "external",
    pathLabel: "averyfreeman/git-shed",
    stack: ["Go", "Git", "CLI"],
    status: "live",
    thumbnail: "/repository-previews/averyfreeman--git-shed.webp",
    repoUrl: "https://github.com/averyfreeman/git-shed",
  },
  {
    slug: "git-bbq",
    category: "cli",
    title: "Git-BBQ",
    tagline:
      "Personalized git habits, agent-focused scaffolding files, and ADR docs extending the grill-me ecosystem.",
    location: "external",
    pathLabel: "averyfreeman/Git-BBQ",
    stack: ["Go", "Git", "CLI"],
    status: "live",
    thumbnail: "/repository-previews/averyfreeman--git-bbq.webp",
    repoUrl: "https://github.com/averyfreeman/Git-BBQ",
  },
  {
    slug: "ai-dupefixer-cli",
    category: "cli",
    title: "ai-dupefixer-cli",
    tagline:
      "Swift command-line utility for detecting and cleaning duplicate files with AI assistance.",
    location: "external",
    pathLabel: "averyfreeman/ai-dupefixer-cli",
    stack: ["Swift", "CLI"],
    status: "in-progress",
    thumbnail: "/repository-previews/averyfreeman--ai-dupefixer-cli.webp",
    repoUrl: "https://github.com/averyfreeman/ai-dupefixer-cli",
  },
  {
    slug: "go-archorg-dl",
    category: "cli",
    title: "go-archorg-dl",
    tagline:
      "Go CLI for downloading and reconstructing media collections from Archive.org.",
    location: "external",
    pathLabel: "averyfreeman/go-archorg-dl",
    stack: ["Go", "CLI"],
    status: "live",
    thumbnail: "/repository-previews/averyfreeman--go-archorg-dl.webp",
    repoUrl: "https://github.com/averyfreeman/go-archorg-dl",
  },
  {
    slug: "go-filemover",
    category: "cli",
    title: "go-filemover",
    tagline:
      "Filewatcher written in Go that moves files automatically from WSL to the Windows host.",
    location: "external",
    pathLabel: "averyfreeman/go-filemover",
    stack: ["Go", "WSL", "CLI"],
    status: "live",
    thumbnail: "/repository-previews/averyfreeman--go-filemover.webp",
    repoUrl: "https://github.com/averyfreeman/go-filemover",
  },
  {
    slug: "parse-path",
    category: "cli",
    title: "parse-path",
    tagline:
      "Scripts to convert Windows backslash npm tree output into portable POSIX forward-slash paths.",
    location: "external",
    pathLabel: "averyfreeman/parse-path",
    stack: ["Python", "CLI"],
    status: "live",
    thumbnail: "/repository-previews/averyfreeman--parse-path.webp",
    repoUrl: "https://github.com/averyfreeman/parse-path",
  },
];
```

**Step 4.2 (`components/showcase-carousel.tsx`)**:
- Add optional props with defaults preserving current behavior:
  - `title = "Project Showcase"`
  - `subtitle = "Policy, engineering, and publishing work"`
  - `sectionId = "landing-showcase-title"`
  - `ctaHref = "/showcase"`
  - `ctaLabel = "View all in Showcase →"`
  - `carouselAriaLabel = "Project showcase carousel"`
- Add `plugins: "Developer Plugins"` and `cli: "Terminal Utilities"` to `CATEGORY_LABEL`.
- Change `reveal` classes on the header and carousel wrapper to `reveal reveal-slow` (1/2 speed = `1.2s ease`).
- Center the section container with `mx-auto w-full max-w-4xl` so the showcase carousel is visibly centered on wide viewports (and keeps zero horizontal overflow on narrow viewports).
- Prefix slide IDs with `sectionId` (`id={`${sectionId}-slide-${item.slug}`}`) to avoid duplicate DOM IDs across the 3 carousels.

**Step 4.3 (Create Named Wrapper Components)**:
- `components/developer-plugins-carousel.tsx`:
```tsx
import { ShowcaseCarousel } from "@/components/showcase-carousel";
import type { ShowcaseItem } from "@/lib/showcase";

export function DeveloperPluginsCarousel({ items }: { items: ShowcaseItem[] }) {
  return (
    <ShowcaseCarousel
      items={items}
      title="Developer Plugins"
      subtitle="Codex plugins, MCP servers, and shell extensions"
      sectionId="developer-plugins-title"
      ctaHref="/repos"
      ctaLabel="View all in Repos →"
      carouselAriaLabel="Developer plugins carousel"
    />
  );
}
```
- `components/terminal-utilities-carousel.tsx`:
```tsx
import { ShowcaseCarousel } from "@/components/showcase-carousel";
import type { ShowcaseItem } from "@/lib/showcase";

export function TerminalUtilitiesCarousel({ items }: { items: ShowcaseItem[] }) {
  return (
    <ShowcaseCarousel
      items={items}
      title="Terminal Utilities"
      subtitle="Go, Rust, Python, and Swift command-line tools"
      sectionId="terminal-utilities-title"
      ctaHref="/repos"
      ctaLabel="View all in Repos →"
      carouselAriaLabel="Terminal utilities carousel"
    />
  );
}
```

**Step 4.4 (`app/page.tsx`)**:
Render all three carousels inside `<HeroPanel>` with consistent vertical spacing (`space-y-12` or built-in `mt-12`):
```tsx
import { DeveloperPluginsCarousel } from "@/components/developer-plugins-carousel";
import { HeroPanel } from "@/components/hero-panel";
import { ShowcaseCarousel } from "@/components/showcase-carousel";
import { TerminalUtilitiesCarousel } from "@/components/terminal-utilities-carousel";
import {
  DEVELOPER_PLUGIN_ITEMS,
  SHOWCASE_ITEMS,
  TERMINAL_UTILITY_ITEMS,
} from "@/lib/showcase";

export default function Home() {
  return (
    <HeroPanel
      subtitle="Because Everybody Needs A Hobby"
      ctaHref="/articles"
      ctaLabel="Open the articles table of contents"
      ctaImageSrc="/coffee-cup-icon.webp"
    >
      <div className="space-y-6">
        <ShowcaseCarousel items={SHOWCASE_ITEMS} />
        <DeveloperPluginsCarousel items={DEVELOPER_PLUGIN_ITEMS} />
        <TerminalUtilitiesCarousel items={TERMINAL_UTILITY_ITEMS} />
      </div>
    </HeroPanel>
  );
}
```

---

### Task 5: Center Showcase Previews, Subtitle, and Articles TOC CTA

**Files**:
- `app/styles/shell.css`

**Edit**: Update `.hero-subtitle` and `.toc-card-wrap` (lines 328–340):

```css
  .hero-subtitle {
    max-width: 38ch;
    margin-top: 2rem;
    margin-inline: auto;
    text-align: center;
    color: var(--ctp-subtext-1);
    font-family: var(--font-serif);
    font-size: clamp(1.2rem, 2.1vw, 1.75rem);
    font-style: italic;
    line-height: 1.35;
  }

  .toc-card-wrap {
    margin-top: 1.5rem;
    display: flex;
    justify-content: center;
  }
```
And because `ShowcaseCarousel` uses `mx-auto w-full max-w-4xl`, all three carousels, the subtitle, and the articles CTA align cleanly along the same center axis.

---

### Task 6: Footer Polish (Replace "X" with "Twitter" & Shorten Tagline + Squirrel Icon)

**Files**:
- `components/footer.tsx`

**Edit**:
1. Import `GoSquirrel` from `"react-icons/go"` (monochrome SVG, inherits `currentColor`).
2. Update `.footer-note` to:
```tsx
          <p className="footer-note inline-flex items-center gap-1.5">
            <span>Systemic process-squirrels</span>
            <GoSquirrel
              className="inline-block size-5 shrink-0"
              aria-hidden="true"
            />
          </p>
```
*(20px × 20px monochrome SVG, well within the ~30px max.)*
3. Update the X link (lines 36–42) to:
```tsx
            <Link
              href="https://twitter.com/unixgreybeard"
              target="_blank"
              rel="noopener noreferrer"
            >
              Twitter
            </Link>
```

---

### Task 7: Full Verification

Run all checks in `/Users/avery/build/frontend-smorgasboard/UnixGreybeard.Org`:
```bash
pnpm typecheck && pnpm lint && pnpm test
```
Expected: exit code `0`, 6/6 unit tests passing (5 existing + 1 new `profile-sync.test.ts`).

Run E2E tests against the running app (or via Playwright's webServer):
```bash
pnpm test:e2e
```
Expected: all Playwright specs in `tests/e2e/home.spec.ts` pass (verifying title → showcase → articles link order, carousel controls, theme toggle, and zero horizontal overflow at `1024, 800, 640, 400, 320`px).

Verify no references to `"X"` or `x.com` remain:
```bash
rg 'x\.com|>X<' components/ app/
```
Expected: no matches.

---

## Risks, Tradeoffs, and Open Questions

- **GIF slowdown is in-place**: Running `scripts/slow-gifs.py` modifies the 5 GIFs in `public/`. Because the repo is git-tracked, `git checkout -- public/*.gif` trivially reverts them if ~15% feels too fast or too slow.
- **GitHub API rate limits on `pnpm sync-profile` / `pnpm sync-repos`**: Unauthenticated GitHub REST calls allow 60 req/hr. `pnpm sync-profile` uses only 1 request; if `GITHUB_TOKEN` is unset and `pnpm sync-repos` hits rate limits, `lib/profile.ts` still ensures the sidebar shows `121` via `Math.max(getRepositoryCount(), profileStats.publicRepositories)`.
- **Prototype repo selection**: The 6 Developer Plugins and 7 Terminal Utilities were chosen from non-fork + notable Codex/MCP/CLI repos that already have `.webp` thumbnails in `public/repository-previews/`. Easy to swap or reorder later in `lib/showcase.ts`.
- **Order of "Because Everybody Needs A Hobby"**: Currently `HeroPanel` renders `{children}` (the carousels) above the subtitle and TOC card, so placing `DeveloperPluginsCarousel` and `TerminalUtilitiesCarousel` inside `{children}` automatically places the centered subtitle and TOC card beneath all three carousels. If you want the subtitle/TOC card between Showcase and Developer Plugins instead, just say the word before execution.
