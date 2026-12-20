import Image from "next/image";

interface SidebarProps {
  articleCount: number;
  repoCount: number;
  followers: number;
  following: number;
}

const links = [
  {
    href: "https://unixgreybeard.org",
    label: "unixgreybeard.org",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        aria-hidden="true"
      >
        <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
        <polyline points="15 3 21 3 21 9" />
        <line x1="10" y1="14" x2="21" y2="3" />
      </svg>
    ),
  },
  {
    href: "https://github.com/averyfreeman",
    label: "GitHub",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z" />
      </svg>
    ),
  },
  {
    href: "https://linkedin.com/in/averyfreeman",
    label: "LinkedIn",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
      </svg>
    ),
  },
  {
    href: "https://twitter.com/unixgreybeard",
    label: "Twitter",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M23 3a10.9 10.9 0 0 1-3.14 1.53 4.48 4.48 0 0 0-7.86 3v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5a4.5 4.5 0 0 0-.08-.83A7.72 7.72 0 0 0 23 3z" />
      </svg>
    ),
  },
];

export function Sidebar({
  articleCount,
  repoCount,
  followers,
  following,
}: SidebarProps) {
  return (
    <aside className="sidebar" aria-label="Profile sidebar">
      <div className="avatar sidebar-avatar-wrap reveal">
        <div>
          <Image
            src="/averyfreeman-avatar.webp"
            alt="Avery Freeman"
            width={345}
            height={345}
            loading="eager"
            sizes="(max-width: 640px) 6.75rem, (max-width: 1200px) 8.25rem, 13rem"
            className="sidebar-avatar"
          />
        </div>
      </div>

      <section
        className="sidebar-profile reveal"
        aria-labelledby="profile-title"
      >
        <h2 id="profile-title" className="sidebar-japanese" lang="ja">
          アブリーフリーマン
        </h2>
        <p className="sidebar-username">averyfreeman · he/him</p>
        <p className="sidebar-bio">Can&apos;t stop, won&apos;t stop.</p>

        <div className="sidebar-follow" aria-label="GitHub profile statistics">
          <span>
            <strong data-count={String(followers)}>{followers}</strong>{" "}
            followers
          </span>
          <span aria-hidden="true">·</span>
          <span>
            <strong data-count={String(following)}>{following}</strong>{" "}
            following
          </span>
        </div>

        <nav className="sidebar-links" aria-label="Profile links">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="sidebar-link"
              target="_blank"
              rel="noopener noreferrer"
            >
              {link.icon}
              <span>{link.label}</span>
            </a>
          ))}
        </nav>
      </section>

      <div className="sidebar-stats reveal" aria-label="Profile statistics">
        <div className="sidebar-stat">
          <span className="sidebar-stat-label">Articles</span>
          <span className="sidebar-stat-value" data-count={String(articleCount)}>
            {articleCount}
          </span>
        </div>
        <div className="sidebar-stat">
          <span className="sidebar-stat-label">Repositories</span>
          <span className="sidebar-stat-value" data-count={String(repoCount)}>
            {repoCount}
          </span>
        </div>
      </div>
    </aside>
  );
}
