import Link from "next/link";

export function Footer() {
  return (
    <footer className="footer site-footer">
      <div className="footer-inner">
        <div>
          <Link href="/" className="footer-brand">
            unixgreybeard.org
          </Link>
          <p className="footer-note">
            Systemic processes produced by thoughtful squirrels.
          </p>
        </div>

        <div className="footer-meta">
          <nav className="footer-links" aria-label="Footer navigation">
            <Link href="/articles">Articles</Link>
            <Link href="/showcase">Showcase</Link>
            <Link href="/repos">Repos</Link>
            <Link href="/archive">Archive</Link>
            <Link
              href="https://github.com/averyfreeman"
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub
            </Link>
            <Link
              href="https://linkedin.com/in/averyfreeman"
              target="_blank"
              rel="noopener noreferrer"
            >
              LinkedIn
            </Link>
            <Link
              href="https://x.com/averyfreeman"
              target="_blank"
              rel="noopener noreferrer"
            >
              X
            </Link>
          </nav>

          <p className="footer-copyright">
            🄯 {new Date().getFullYear()} Avery Freeman
          </p>
        </div>
      </div>
    </footer>
  );
}
