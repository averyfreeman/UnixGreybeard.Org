import Link from "next/link";
import { GoSquirrel } from "react-icons/go";

export function Footer() {
  return (
    <footer className="footer site-footer">
      <div className="footer-inner">
        <div>
          <Link href="/" className="footer-brand">
            unixgreybeard.org
          </Link>
          <p className="footer-note inline-flex items-center gap-1.5">
            <span>Systemic process-squirrels</span>
            <GoSquirrel
              className="inline-block size-5 shrink-0"
              aria-hidden="true"
            />
          </p>
        </div>

        <div className="footer-meta">
          <nav className="footer-links" aria-label="Footer navigation">
            <Link href="/articles">Articles</Link>
            <Link href="/developer">Developer</Link>
            <Link href="/policy">Policy</Link>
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
              href="https://twitter.com/unixgreybeard"
              target="_blank"
              rel="noopener noreferrer"
            >
              Twitter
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
