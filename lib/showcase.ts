import { repositoryProjection } from "../data/repositories.mjs";

export type ShowcaseStatus =
  | "live"
  | "in-progress"
  | "case-study"
  | "in-design"
  | "archived";

export type ShowcaseCategory = "policy" | "plugins" | "cli";

export const SHOWCASE_CATEGORIES: ReadonlyArray<{
  id: ShowcaseCategory;
  title: string;
  description: string;
}> = [
  {
    id: "policy",
    title: "Policy & Civic-Tech",
    description:
      "Economic models, congressional accountability tools, campaign-finance maps, and research workbenches.",
  },
  {
    id: "plugins",
    title: "AI Infrastructure and Developer Tools",
    description:
      "Owly clients, multi-harness plugins, and tools that support agent workflows.",
  },
  {
    id: "cli",
    title: "Terminal Utilities",
    description:
      "Command-line tools for file, network, and system work.",
  },
];

export type ShowcaseItem = {
  slug: string;
  category: ShowcaseCategory;
  title: string;
  tagline: string;
  location: "workspace" | "external";
  pathLabel: string;
  stack: string[];
  status: ShowcaseStatus;
  warning?: string;
  thumbnail: string;
  video?: string;
  poster?: string;
  href?: string;
  repoUrl?: string;
};

type RepositoryRecord = {
  name: string;
  full_name: string;
  html_url: string;
  description: string | null;
  language: string | null;
  topics: string[];
  size: number;
  pushed_at: string;
  updated_at: string;
  archived: boolean;
};

type CuratedCopy = {
  title?: string;
  tagline: string;
  status?: ShowcaseStatus;
  warning?: string;
  href?: string;
  repoUrl?: string;
  thumbnail?: string;
  video?: string;
  poster?: string;
  location?: "workspace" | "external";
  pathLabel?: string;
  stack?: string[];
};

const repositories = (repositoryProjection.repositories ??
  []) as unknown as RepositoryRecord[];

const repositoryByName = new Map(
  repositories.map((repo) => [repo.name.toLowerCase(), repo]),
);

function previewSlug(fullName: string): string {
  return fullName
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, "--");
}

function previewPath(fullName: string): string {
  return `/repository-previews/${previewSlug(fullName)}.webp`;
}

function slugify(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function itemFromRepo(
  repoName: string,
  category: ShowcaseCategory,
  copy: CuratedCopy,
): ShowcaseItem {
  const repo = repositoryByName.get(repoName.toLowerCase());
  if (!repo) {
    throw new Error(`Missing synced GitHub repository: ${repoName}`);
  }

  const stack =
    copy.stack ??
    [repo.language].filter((value): value is string => Boolean(value));

  return {
    slug: slugify(repo.name),
    category,
    title: copy.title ?? repo.name,
    tagline: copy.tagline,
    location: copy.location ?? "external",
    pathLabel: copy.pathLabel ?? repo.full_name,
    stack,
    status: copy.status ?? (repo.archived ? "archived" : "live"),
    warning: copy.warning,
    thumbnail: copy.thumbnail ?? previewPath(repo.full_name),
    video: copy.video,
    poster: copy.poster,
    href: copy.href,
    repoUrl: copy.repoUrl ?? repo.html_url,
  };
}

export const POLICY_ITEMS: ShowcaseItem[] = [
  {
    slug: "plotly-econ-models",
    category: "policy",
    title: "Plotly Economic Models",
    tagline:
      "Interactive economic models for ambitious, revolutionary proposals for housing, healthcare, education, industrial policy, addressing oligopoly, and reducing federal debt payments. Provides scenarios and allows researcher to adjust key variables interactively.",
    location: "external",
    pathLabel: "../data-analysis/plotly-econ-models",
    stack: ["Next.js 16", "Chakra UI", "Plotly.js", "TypeScript"],
    status: "live",
    thumbnail: "/demos/plotly-econ-models-poster.webp",
    video: "/demos/plotly-econ-models.webm",
    poster: "/demos/plotly-econ-models-poster.webp",
    href: "https://plotly-econ-models.unixgreybeard.org",
    repoUrl: "https://github.com/averyfreeman/plotly-econ-models",
  },
  {
    slug: "progress-rocket",
    category: "policy",
    title: "Progress Rocket",
    tagline:
      "Publishes policy dossiers and research notes as a searchable site. Helps writers and researchers share evidence with a wider audience.",
    location: "workspace",
    pathLabel: "./progress-rocket",
    stack: ["Astro 7", "Starlight", "Tailwind 4", "Cloudflare Workers"],
    status: "live",
    thumbnail: "/demos/progress-rocket-poster.webp",
    video: "/demos/progress-rocket.webm",
    poster: "/demos/progress-rocket-poster.webp",
    href: "https://progress-rocket.unixgreybeard.org",
  },
  {
    slug: "chicken-and-waffles",
    category: "policy",
    title: "Chicken & Waffles: Moral Clarity to Congress",
    tagline:
      "Tracks congressional votes, changing positions, stock trades, and estimated net worth. Helps constituents and reporters see when a member wavers or refuses to take a stand.",
    location: "workspace",
    pathLabel: "./chicken-and-waffles",
    stack: ["Python", "Django", "Spec Kit"],
    status: "live",
    thumbnail: "/demos/chicken-and-waffles-poster.webp",
    video: "/demos/chicken-and-waffles.webm",
    poster: "/demos/chicken-and-waffles-poster.webp",
    href: "https://chicken-and-waffles.unixgreybeard.org",
    repoUrl: "https://github.com/averyfreeman/chicken-and-waffles",
  },
  {
    slug: "geospatial-map-of-lobby-funders",
    category: "policy",
    title: "Lobby Funders Geospatial Map",
    tagline:
      "Maps lobby funding across state boundaries and renders animated maps. Helps researchers and journalists follow money that crosses state lines.",
    location: "workspace",
    pathLabel: "./geospatial-map-of-lobby-funders",
    stack: ["Python", "Docker", "GeoPandas", "FFmpeg"],
    status: "archived",
    thumbnail: "/lobbyists.gif",
    href: "https://develmonk.com/2024/06/12/graphing-numbers-with-geospatial-boundaries-using-geopandas-and-matplotlib/",
    repoUrl: "https://github.com/averyfreeman/geospatial-map-of-lobby-funders",
  },
  {
    slug: "youtube-video-bibliographer",
    category: "policy",
    title: "YouTube Video Bibliographer",
    tagline:
      "Pulls timestamped quotes, legislative references, and citations from video transcripts. Helps researchers and writers check claims and find source clips fast.",
    location: "workspace",
    pathLabel: "./youtube-video-bibliographer",
    stack: ["Next.js 16", "DaisyUI 5", "Node.js", "Playwright"],
    status: "live",
    thumbnail: "/showcase-screenshots/youtube-video-bibliographer-scr.webp",
    href: "https://youtube-video-bibliographer.unixgreybeard.org",
    repoUrl: "https://github.com/averyfreeman/youtube-video-bibliographer",
  },
  {
    slug: "airflow-ai-search-pipeline",
    category: "policy",
    title: "AI Search Articles",
    tagline:
      "Turns Google Takeout AI Search and Gemini discussions into reviewed articles. Helps writers turn saved research into publishable notes.",
    location: "workspace",
    pathLabel: "./Airflow-AI_Search-to-Blog-Article-Pipeline",
    stack: ["Python", "Apache Airflow", "Markdown"],
    status: "case-study",
    thumbnail:
      "/repository-previews/averyfreeman--airflow-ai_search-to-blog-article-pipeline.webp",
    href: "/articles",
    repoUrl:
      "https://github.com/averyfreeman/Airflow-AI_Search-to-Blog-Article-Pipeline",
  },
];

export const SHOWCASE_ITEMS = POLICY_ITEMS;

const OWLY_COPY: Record<string, CuratedCopy> = {
  "owly-backend": {
    title: "Owly Backend",
    tagline:
      "Runs the Owly personal assistant as a local service. Meant to pick up the slack between the AI tool stack, a prompt engineer, and the role of an in-house FDE.",
    status: "in-progress",
  },
  "owly-web": {
    title: "Owly Web",
    tagline:
      "Browser client for Owly. Lets people chat with their assistant and review saved work from any browser.",
    status: "in-progress",
    video: "/demos/owly-web.webm",
    poster: "/demos/owly-web-poster.webp",
  },
  "owly-prompt-engineer": {
    title: "Owly Prompt Engineer",
    tagline:
      "Turns a rough request into one focused prompt or an ordered chain. Helps people split large requests and tune agent work before they run it.",
    status: "in-progress",
    warning: "Warning: unstable",
  },
  "owly-desktop": {
    title: "Owly Desktop",
    tagline:
      "Desktop client for Owly on macOS and Linux. Useful when you want the assistant in its own window with a bundled daemon.",
    status: "in-progress",
  },
  "owly-mobile": {
    title: "Owly Mobile",
    tagline:
      "Mobile client for Owly. Lets you reach your assistant from a phone.",
    status: "in-progress",
  },
};

const PRIMARY_PLUGIN_COPY: Record<string, CuratedCopy> = {
  "spec-bbq": {
    title: "Spec BBQ",
    tagline:
      "Runs a full spec-to-code workflow for Hermes, Pi, Codex, and Antigravity. Helps teams plan features, write specs, test changes, and review the result.",
  },
  "task-runner": {
    title: "Multi-Turn Task Runner",
    tagline:
      "Breaks an approved plan into small tasks and runs them one at a time in Hermes, Pi, Codex, or Antigravity. Useful for long projects that span many agent turns.",
  },
  "spit-roast": {
    title: "Spit-Roast",
    tagline:
      "Adds docstrings and builds a documentation site with terminal demos for Go and Rust projects. Works in Hermes, Pi, Codex, and Antigravity.",
  },
  "linkedin-manager": {
    title: "LinkedIn Manager",
    tagline:
      "Lets an agent prepare and apply reviewed LinkedIn changes through a visible browser tab. Runs as a CLI and MCP server in Hermes, Pi, Codex, and Antigravity, with dry runs and approval gates.",
  },
};

const GOVERNOR_COPY: CuratedCopy = {
  title: "Plugin Governor",
  tagline:
    "Keeps one checkout of each plugin and links it into Hermes, Pi, Codex, and Antigravity. Helps people who use several coding harnesses avoid duplicate clones and stale submodules.",
};

const PRIMARY_PLUGIN_NAMES = [
  "spec-bbq",
  "task-runner",
  "spit-roast",
  "linkedin-manager",
];

const GOVERNOR_REPO_NAME = "plugin-governor";

const EXPLICIT_OTHER_PLUGINS = new Set([
  "mail-rag",
  "slackermail",
  "codex-mcp-for-ubuntu",
]);

const EXCLUDED_OTHER_PLUGINS = new Set([
  "ai-software-architect",
  "astra-watch",
  "plugin-audit",
  "debian-and-centos-sysadmin-skills",
]);

const PROMOTED_OTHER_PLUGIN_NAMES = ["git-bbq-hermes"];

const OTHER_PLUGIN_COPY: Record<string, CuratedCopy> = {
  "codex-mcp-for-ubuntu": {
    title: "Ubuntu MCP Server",
    tagline:
      "Lets Codex run approved Ubuntu commands, read files, and fetch system information through MCP. Helps people manage Linux machines from an assistant session.\n(Note: Recommended for environments with certain permissions requirements, or without agent terminal access, as local CLI tools more token efficient than MCP servers)",
    status: "live",
  },
  "spec-kit-codex-plugin": {
    title: "Spec Kit for Codex",
    tagline:
      "Guides Codex through specification, planning, implementation, and brownfield adoption with review gates. Helps teams use Spec Kit inside Codex. Forked for use in the spec-bbq project.",
  },
  "git-bbq-hermes": {
    title: "Git BBQ for Hermes",
    tagline:
      "Hermes version of Git-BBQ for recording architecture decisions and agent guidance. Helps Hermes users keep project context in the repository.",
    status: "archived",
  },
  "mail-rag": {
    title: "Mail RAG",
    tagline:
      "Imports Gmail into a local archive with PostgreSQL search and embeddings. A backend to cleanup and wrangle an overflowing mailbox.",
  },
  slackermail: {
    title: "Slackermail",
    tagline:
      "Brings new unread Gmail into Slack with buttons to archive, mark spam, snooze, or label. Helps people triage a busy mailbox from Slack and reply in threads.",
  },
};

function isDetectedHarnessPlugin(repo: RepositoryRecord): boolean {
  const name = repo.name.toLowerCase();
  const featured =
    name === GOVERNOR_REPO_NAME ||
    PRIMARY_PLUGIN_NAMES.includes(name) ||
    name.startsWith("owly-");

  if (featured) return false;
  if (EXCLUDED_OTHER_PLUGINS.has(name)) return false;
  if (repo.topics.includes("cockpit-plugin")) return false;
  if (repo.topics.includes("nushell-plugin")) return false;

  return (
    repo.topics.includes("coding-harness-plugin") ||
    Array.from(EXPLICIT_OTHER_PLUGINS).some(
      (explicit) => explicit.toLowerCase() === name,
    )
  );
}

const owlyRepoNames = [
  "owly-backend",
  ...repositories
    .filter(
      (repo) =>
        /^owly-/i.test(repo.name) &&
        !["owly-backend", "owly-prompt-engineer"].includes(
          repo.name.toLowerCase(),
        ),
    )
    .sort((left, right) => right.size - left.size)
    .map((repo) => repo.name),
  "owly-prompt-engineer",
];

const promotedPluginRepos = PROMOTED_OTHER_PLUGIN_NAMES.map((name) =>
  repositoryByName.get(name.toLowerCase()),
).filter((repo): repo is RepositoryRecord => Boolean(repo));

const otherPluginRepos = repositories
  .filter(
    (repo) =>
      isDetectedHarnessPlugin(repo) &&
      !PROMOTED_OTHER_PLUGIN_NAMES.includes(repo.name.toLowerCase()),
  )
  .sort(
    (left, right) =>
      new Date(right.pushed_at).getTime() -
      new Date(left.pushed_at).getTime(),
  );

const allOtherPluginRepos = [...promotedPluginRepos, ...otherPluginRepos];

export const OTHER_DETECTED_PLUGIN_REPOS = allOtherPluginRepos.map((repo) => ({
  name: repo.name,
  url: repo.html_url,
}));

export const DEVELOPER_ITEMS: ShowcaseItem[] = [
  ...owlyRepoNames.map((name) =>
    itemFromRepo(name, "plugins", OWLY_COPY[name]),
  ),
  ...PRIMARY_PLUGIN_NAMES.map((name) =>
    itemFromRepo(name, "plugins", PRIMARY_PLUGIN_COPY[name]),
  ),
  itemFromRepo(GOVERNOR_REPO_NAME, "plugins", GOVERNOR_COPY),
  ...allOtherPluginRepos.map((repo) =>
    itemFromRepo(repo.name, "plugins", {
      ...(OTHER_PLUGIN_COPY[repo.name] ?? {
        tagline:
          repo.description ??
          "New plugin from GitHub. Repository description is not available yet.",
      }),
    }),
  ),
];

export const DEVELOPER_PLUGIN_ITEMS = DEVELOPER_ITEMS;

const TERMINAL_COPY: Record<string, CuratedCopy> = {
  ansipath: {
    tagline:
      "Prints each $PATH entry on its own line in rainbow colors and adds handy path management commands. Helps you spot broken or duplicate path entries fast.",
  },
  zpaqr: {
    tagline:
      "Backs up files to rsync.net or another non-interactive SSH server with incremental, encrypted, versioned archives. Helps people restore old versions and browse ZFS snapshots from a local web UI.",
    status: "live",
  },
  "iproute-rs": {
    title: "iproute-rs",
    tagline:
      "Runs common Linux ip commands with typed netlink requests and text, JSON, or YAML output. Useful for Linux network admins and scripts that need stable network data.",
  },
  "nu_plugin_net": {
    title: "nu_plugin_net",
    tagline:
      "Lists network interfaces as structured records inside Nushell. Helps Nushell users script network inventory and inspections.",
  },
  "nu_plugin_ipscan": {
    title: "nu_plugin_ipscan",
    tagline:
      "Finds local network devices with ARP discovery inside Nushell. Helps Nushell users see what is on their LAN.",
  },
  "git-shed": {
    tagline:
      "Audits Git checkouts, publishes reviewed work, and moves recoverable checkouts to Trash in batches. Helps developers clean up old project folders without losing work.",
  },
  "Git-BBQ": {
    title: "Git-BBQ",
    tagline:
      "Records design decisions and agent guidance in the repository, with explicit Git permissions. Helps teams keep architecture context close to the code.",
  },
  "ai-dupefixer-cli": {
    title: "dupefix",
    tagline:
      "Finds likely duplicate files and safe cleanup suggestions on macOS. Helps people reclaim disk space without deleting files by guesswork.",
  },
  "go-archorg-dl": {
    tagline:
      "Downloads complete TV programs from Archive.org with resume and checksum checks. Helps people rebuild media collections reliably.",
  },
  "go-filemover": {
    tagline:
      "Watches WSL folders and moves matching files to the Windows host. Helps WSL users share files without manual copying.",
  },
  "parse-path": {
    tagline:
      "Converts Windows backslash npm tree output into portable POSIX paths. Helps scripts and docs work across operating systems.",
  },
};

const TERMINAL_REPO_NAMES = [
  "ansipath",
  "zpaqr",
  "iproute-rs",
  "nu_plugin_net",
  "nu_plugin_ipscan",
  "git-shed",
  "Git-BBQ",
  "ai-dupefixer-cli",
  "go-archorg-dl",
  "go-filemover",
  "parse-path",
];

export const TERMINAL_UTILITY_ITEMS: ShowcaseItem[] = TERMINAL_REPO_NAMES.map(
  (name) => itemFromRepo(name, "cli", TERMINAL_COPY[name]),
);
