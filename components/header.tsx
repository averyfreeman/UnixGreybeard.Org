"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ThemeToggle } from "@/components/theme-toggle";

export function Header() {
  const pathname = usePathname();

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link href="/" className="header-brand" aria-label="Avery Freeman home">
          <Image
            src="/unixgreybeard_color.svg"
            alt=""
            width={32}
            height={32}
            className="header-avatar"
          />
          <span className="header-name">unixgreybeard.org</span>
        </Link>

        <nav className="header-nav" aria-label="Main navigation">
          <Link
            href="/"
            className={`header-nav-link ${pathname === "/" ? "active" : ""}`}
          >
            Home
          </Link>
          <Link
            href="/articles"
            className={`header-nav-link ${pathname.startsWith("/articles") ? "active" : ""}`}
          >
            Articles
          </Link>
          <Link
            href="/developer"
            className={`header-nav-link ${pathname.startsWith("/developer") ? "active" : ""}`}
          >
            Developer
          </Link>
          <Link
            href="/policy"
            className={`header-nav-link ${pathname.startsWith("/policy") ? "active" : ""}`}
          >
            Policy
          </Link>
          <Link
            href="/repos"
            className={`header-nav-link ${pathname.startsWith("/repos") ? "active" : ""}`}
          >
            Repos
          </Link>
          <Link
            href="/archive"
            className={`header-nav-link ${pathname.startsWith("/archive") ? "active" : ""}`}
          >
            Archive
          </Link>
        </nav>

        <div className="header-actions">
          <a
            href="https://github.com/averyfreeman"
            className="header-external"
            target="_blank"
            rel="noopener noreferrer"
          >
            GitHub <span aria-hidden="true">↗</span>
          </a>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
