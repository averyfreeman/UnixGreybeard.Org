export type ShowcaseStatus =
  | "live"
  | "in-progress"
  | "case-study"
  | "in-design"
  | "archived";

export type ShowcaseCategory =
  | "policy"
  | "engineering"
  | "publishing"
  | "plugins"
  | "cli";

export const SHOWCASE_CATEGORIES: ReadonlyArray<{
  id: ShowcaseCategory;
  title: string;
  description: string;
}> = [
  {
    id: "policy",
    title: "Policy & Civic-Tech",
    description:
      "Interactive economic models, policy dossiers, congressional accountability tools, and campaign-finance visualizations.",
  },
  {
    id: "engineering",
    title: "Engineering & AI Systems",
    description:
      "Multi-client assistants, transcript research workbenches, and automated content pipelines.",
  },
  {
    id: "publishing",
    title: "Web & Publishing",
    description:
      "The central static-exported hub unifying articles, repositories, archives, and project showcases.",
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
  thumbnail: string;
  href?: string;
  repoUrl?: string;
};

export const SHOWCASE_ITEMS: ShowcaseItem[] = [
  // Policy & Civic-Tech
  {
    slug: "plotly-econ-models",
    category: "policy",
    title: "Plotly Economic Models",
    tagline:
      "Interactive macroeconomic and housing/tariff/payments policy visualizations built with Next.js 16, Chakra UI v3, and Plotly.js.",
    location: "external",
    pathLabel: "../data-analysis/plotly-econ-models",
    stack: ["Next.js 16", "Chakra UI", "Plotly.js", "TypeScript"],
    status: "live",
    thumbnail: "/plotly-econ-models.gif",
    href: "https://plotly-econ-models.unixgreybeard.org",
  },
  {
    slug: "progress-rocket",
    category: "policy",
    title: "Progress Rocket",
    tagline:
      "Policy dossier and knowledge publication site built on Astro 7, Starlight, Mermaid, and Cloudflare Workers.",
    location: "workspace",
    pathLabel: "./progress-rocket",
    stack: ["Astro 7", "Starlight", "Tailwind 4", "Cloudflare Workers"],
    status: "live",
    thumbnail: "/progress-rocket.gif",
    href: "https://progress-rocket.unixgreybeard.org",
  },
  {
    slug: "chicken-and-waffles",
    category: "policy",
    title: "Chicken & Waffles: Moral Clarity to Congress",
    tagline:
      "Keep congress accountable by keeping a record of their votes, their stated positions, if their positions change over time, if they waffle, lie, or are scared to stand up with conviction. Also tracks individual stock trades and member estimated net worth",
    location: "workspace",
    pathLabel: "./chicken-and-waffles",
    stack: ["Python", "Django", "Spec Kit"],
    status: "live",
    thumbnail: "/chicken-and-waffles.gif",
    href: "https://chicken-and-waffles.unixgreybeard.org",
    repoUrl: "https://github.com/averyfreeman/chicken-and-waffles",
  },
  {
    slug: "geospatial-map-of-lobby-funders",
    category: "policy",
    title: "Lobby Funders Geospatial Map",
    tagline:
      "Containerized Python geospatial visualization CLI generating state-level lobby funding maps and Pillow + FFmpeg animations.",
    location: "workspace",
    pathLabel: "./geospatial-map-of-lobby-funders",
    stack: ["Python", "Docker", "GeoPandas", "FFmpeg"],
    status: "archived",
    thumbnail: "/lobbyists.gif",
    href: "https://develmonk.com/2024/06/12/graphing-numbers-with-geospatial-boundaries-using-geopandas-and-matplotlib/",
    repoUrl: "https://github.com/averyfreeman/geospatial-map-of-lobby-funders",
  },

  // Engineering & AI Systems
  {
    slug: "owly",
    category: "engineering",
    title: "Owly AI Personal Assistant",
    tagline:
      "Multi-client Rust AI personal assistant with an OpenAPI backend, CLI, Vue web UI, Tauri 2 desktop app, and Kotlin/Swift mobile clients.",
    location: "external",
    pathLabel: "../owly",
    stack: ["Rust", "OpenAPI", "Vue", "Tauri 2", "Kotlin", "Swift"],
    status: "in-progress",
    thumbnail: "/owly.gif",
    repoUrl: "https://github.com/averyfreeman/owly-backend",
  },
  {
    slug: "youtube-video-bibliographer",
    category: "engineering",
    title: "YouTube Video Bibliographer",
    tagline:
      "Next.js 16 research workbench extracting timestamped historical quotes, legislative allusions, and citations, with coordinated screenshots, from video transcripts.",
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
    category: "engineering",
    title: "AI Search Articles Pipeline",
    tagline:
      "Apache Airflow ingestion and curation pipeline converting Google Takeout AI Search & Gemini discussions into structured articles.",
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

  // Web & Publishing
  {
    slug: "unixgreybeard-org",
    category: "publishing",
    title: "UnixGreybeard.Org",
    tagline:
      "Central Next.js 16 + DaisyUI 5 hub for AI Search articles, project showcases, repositories, and historic blog archives.",
    location: "workspace",
    pathLabel: "./UnixGreybeard.Org",
    stack: ["Next.js 16", "React 19", "Tailwind 4", "DaisyUI 5", "MDX"],
    status: "live",
    thumbnail: "/dj_diploma.webp",
    href: "/",
    repoUrl: "https://github.com/averyfreeman/UnixGreybeard.Org",
  },
];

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
    thumbnail:
      "/repository-previews/averyfreeman--codex-long-running-task-plugin.webp",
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
