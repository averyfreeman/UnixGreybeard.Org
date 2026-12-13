export type ShowcaseStatus =
  | "live"
  | "in-progress"
  | "case-study"
  | "in-design"
  | "archived";

export type ShowcaseCategory = "policy" | "engineering" | "publishing";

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
    status: "in-progress",
    thumbnail: "/plotly-econ-models.gif",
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
    status: "in-progress",
    thumbnail: "/progress-rocket.gif",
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
    status: "in-design",
    thumbnail: "/chicken-and-waffles.gif",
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
    href: "/archive/2024/06/graphing-numbers-with-geospatial-boundaries-using-geopandas-and-matplotlib",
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
    thumbnail: "/repository-previews/averyfreeman--owly-showcase.webp",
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
    status: "in-progress",
    thumbnail: "/showcase-screenshots/youtube-video-bibliographer-scr.webp",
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
    href: "/articles",
    repoUrl: "https://github.com/averyfreeman/UnixGreybeard.Org",
  },
];
