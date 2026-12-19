import Link from "next/link";
import { siteConfig } from "@/lib/site-config";
import ThemeToggle from "./ThemeToggle";

/** Sticky header: the toolgrid mark + wordmark home link, and the sibling-site
 *  links. Wraps instead of colliding on a 390px phone. */
export default function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-md supports-[backdrop-filter]:bg-background/70">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-1 px-5 py-3 sm:px-6">
        <Link href="/" className="group flex min-h-11 items-center gap-2.5 rounded-md" aria-label={`${siteConfig.siteName}, all tools`}>
          {/* eslint-disable-next-line @next/next/no-img-element -- static SVG brand mark */}
          <img src="/brand/toolgrid-tile.svg" alt="" width={28} height={28} className="h-7 w-7 transition-transform duration-[var(--dur-base)] ease-[var(--ease-out)] motion-safe:group-hover:rotate-[-6deg]" />
          <span className="font-mono text-sm font-semibold tracking-tight text-foreground">{siteConfig.siteName}</span>
        </Link>
        <div className="flex flex-wrap items-center gap-1">
        {siteConfig.navLinks.length > 0 && (
          <nav aria-label="Sibling sites" className="flex flex-wrap items-center gap-1 text-sm">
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
