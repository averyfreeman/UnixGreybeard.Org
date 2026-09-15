import type { Metadata } from "next";
import "@fontsource-variable/bodoni-moda";
import "@fontsource-variable/m-plus-1-code";
import "@fontsource-variable/spline-sans";
import "@fontsource/architects-daughter";
import "@fontsource/libre-barcode-128-text";
import "@fontsource/rubik-dirt";

import { Header } from "@/components/header";
import { Sidebar } from "@/components/sidebar";
import { Footer } from "@/components/footer";
import { getArticleCount } from "@/lib/articles";
import "./globals.css";

/** Shared `metadata` configuration or API value. */
export const metadata: Metadata = {
  title: "UnixGreybeard Dot Org",
  description: "Markdown articles and projects from Avery Freeman.",
};

/** Handles the `RootLayout` operation. */
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const articleCount = getArticleCount();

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
        <Header />
        <div className="site-shell">
          <main className="main-content">{children}</main>
          <Sidebar articleCount={articleCount} />
        </div>
        <Footer />
      </body>
    </html>
  );
}
