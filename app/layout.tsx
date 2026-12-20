import type { Metadata } from "next";
import "@fontsource-variable/bodoni-moda";
import "@fontsource-variable/m-plus-1-code";
import "@fontsource-variable/spline-sans";
import "@fontsource/architects-daughter";
import "@fontsource/libre-barcode-128-text";
import "@fontsource/rubik-dirt";

import { Header } from "@/components/header";
import { RevealRuntime } from "@/components/reveal-runtime";
import { Sidebar } from "@/components/sidebar";
import { Footer } from "@/components/footer";
import { getArticleCount } from "@/lib/articles";
import { getProfileStats } from "@/lib/profile";
import { getRepositoryCount } from "@/lib/repositories";
import "./globals.css";

export const metadata: Metadata = {
  title: "UnixGreybeard Dot Org",
  description: "Markdown articles and projects from Avery Freeman.",
  manifest: "/site.webmanifest",
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
    other: [
      {
        rel: "icon",
        url: "/android-chrome-192x192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        rel: "icon",
        url: "/android-chrome-512x512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const articleCount = getArticleCount();
  const profileStats = getProfileStats();
  const repoCount = Math.max(
    getRepositoryCount(),
    profileStats.publicRepositories,
  );

  return (
    <html
      lang="en"
      data-theme="catppuccin-mocha"
      data-scroll-behavior="smooth"
      className="h-full antialiased"
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var m=localStorage.getItem("theme-mode");document.documentElement.dataset.theme=m==="light"?"catppuccin-frappe":"catppuccin-mocha"}catch(e){}`,
          }}
        />
      </head>
      <body className="min-h-full bg-base-100 text-base-content">
        <RevealRuntime />
        <Header />
        <div className="site-shell">
          <main className="main-content">{children}</main>
          <Sidebar
            articleCount={articleCount}
            repoCount={repoCount}
            followers={profileStats.followers}
            following={profileStats.following}
          />
        </div>
        <Footer />
      </body>
    </html>
  );
}
