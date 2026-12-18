import { siteConfig } from "@/lib/site-config";

/** Support links + byline, shared by every page. */
export default function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-border">
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-5 py-14 sm:px-6 md:grid-cols-[1.2fr_1fr]">
        <section aria-labelledby="support-heading">
          <h2 id="support-heading" className="text-lg font-semibold tracking-tight text-foreground">
            {siteConfig.supportHeading}
          </h2>
          <ul className="mt-4 space-y-2.5 text-sm text-muted">
            {siteConfig.supportLinks.map((link) => (
              <li key={link.url}>
                <a href={link.url} className="group inline-flex flex-wrap items-baseline gap-x-1.5 rounded-sm">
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
          <p className="flex gap-4">
            <a href={siteConfig.githubProfileUrl} className="underline decoration-border-strong underline-offset-4 hover:text-foreground">
              GitHub
            </a>
            {siteConfig.ownerUrl && (
              <a href={siteConfig.ownerUrl} className="underline decoration-border-strong underline-offset-4 hover:text-foreground">
                {siteConfig.ownerUrlLabel || siteConfig.ownerUrl.replace(/^https?:\/\//, "")}
              </a>
            )}
          </p>
        </div>
      </div>
    </footer>
  );
}
