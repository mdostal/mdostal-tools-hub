import { siteConfig } from "@/lib/site-config";
import ThemeToggle from "./ThemeToggle";

/** Sticky header: the toolgrid mark + wordmark home link, the sibling-site
 *  links (from 640px; on a phone they live in the footer, so the header stays
 *  one 56px row), and the theme toggle. Plain <a> links: every page is static,
 *  and full-page navigation is what lets the title morph and nav line run. */
export default function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-md supports-[backdrop-filter]:bg-background/70">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-x-4 px-5 py-1.5 sm:px-6">
        <a href="/" className="flex min-h-11 items-center gap-2.5 rounded-md" aria-label={`${siteConfig.siteName}, all tools`}>
          {/* eslint-disable-next-line @next/next/no-img-element -- static SVG brand mark */}
          <img src="/brand/toolgrid-tile.svg" alt="" width={28} height={28} className="h-7 w-7" />
          <span className="font-mono text-sm font-semibold tracking-tight text-foreground">{siteConfig.siteName}</span>
        </a>
        <div className="flex items-center gap-1">
          {siteConfig.navLinks.length > 0 && (
            <nav aria-label="Sibling sites" className="hidden items-center gap-1 text-sm sm:flex">
              {siteConfig.navLinks.map((link) => (
                <a
                  key={link.url}
                  href={link.url}
                  className="inline-flex min-h-11 items-center whitespace-nowrap rounded-md px-2.5 text-muted transition-colors hover:text-foreground"
                >
                  {link.label}
                </a>
              ))}
            </nav>
          )}
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
