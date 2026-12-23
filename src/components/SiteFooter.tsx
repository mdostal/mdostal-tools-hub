import { siteConfig } from "@/lib/site-config";

/** Support links, the sibling sites (the header drops them on a phone) and the
 *  byline, shared by every page. */
const same = (a: string, b: string) => a.replace(/\/+$/, "") === b.replace(/\/+$/, "");

export default function SiteFooter() {
  const siblings = siteConfig.navLinks.filter((l) => !siteConfig.supportLinks.some((s) => same(s.url, l.url)));
  return (
    <footer className="mt-24 border-t border-border">
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-5 py-14 sm:px-6 md:grid-cols-[1.2fr_1fr]">
        <section aria-labelledby="support-heading">
          <h2 id="support-heading" className="text-lg font-semibold tracking-tight text-foreground">
            {siteConfig.supportHeading}
          </h2>
          <ul className="mt-4 space-y-1 text-sm text-muted">
            {siteConfig.supportLinks.map((link) => (
              <li key={link.url}>
                <a href={link.url} className="group inline-flex min-h-11 flex-wrap items-center gap-x-1.5 rounded-sm py-1">
                  <span className="font-medium text-foreground underline decoration-border-strong underline-offset-4 transition-colors group-hover:decoration-accent">
                    {link.label}
                  </span>
                  {link.description ? <span>{link.description}</span> : null}
                </a>
              </li>
            ))}
          </ul>
        </section>
        <div className="flex flex-col justify-end gap-3 text-sm text-muted md:items-end md:text-right">
          <p>
            Built by {siteConfig.ownerName}.
            {siteConfig.footerTagline ? <em className="ml-1">{siteConfig.footerTagline}</em> : null}
          </p>
          <p className="flex flex-wrap gap-x-4 md:justify-end">
            <a href={siteConfig.githubProfileUrl} className="inline-flex min-h-11 items-center underline decoration-border-strong underline-offset-4 hover:text-foreground">
              GitHub
            </a>
            {/* The header carries the sibling sites from 640px; below that they live here (unless a support link already goes there). */}
            {siblings.map((link) => (
              <a key={link.url} href={link.url} className="inline-flex min-h-11 items-center underline decoration-border-strong underline-offset-4 hover:text-foreground sm:hidden">
                {link.label.replace(/\s*→\s*$/, "")}
              </a>
            ))}
            {siteConfig.ownerUrl && !siteConfig.navLinks.some((l) => same(l.url, siteConfig.ownerUrl)) && (
              <a href={siteConfig.ownerUrl} className="inline-flex min-h-11 items-center underline decoration-border-strong underline-offset-4 hover:text-foreground">
                {siteConfig.ownerUrlLabel || siteConfig.ownerUrl.replace(/^https?:\/\//, "")}
              </a>
            )}
          </p>
        </div>
      </div>
    </footer>
  );
}
