import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import "@/vendor/motion-kit.css";
import { siteConfig } from "@/lib/site-config";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { THEME_KEY } from "@/lib/theme";
import MotionBoot from "@/components/MotionBoot";
import Analytics from "@/components/Analytics";
import { titleMorphBoot } from "@/vendor/title-morph-boot";

// Applies the saved theme before first paint, so a dark choice never flashes light.
const themeInit = `try{var t=localStorage.getItem(${JSON.stringify(THEME_KEY)});if(t==='light'||t==='dark')document.documentElement.setAttribute('data-theme',t)}catch(e){}`;

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

// Absolute URLs throughout, not metadataBase + relative paths -- same
// explicit-absolute-URL approach used by every child tool's own metadata
// (e.g. medical-study-tracker's app/layout.tsx), so there's no ambiguity
// about how a relative path would resolve.

// icon.svg + favicon.ico + apple-icon.png live in this directory (Next's
// file-based icon convention). All three are rendered from the toolgrid mark
// in public/brand/toolgrid.svg (a hand-drawn SVG of the hub's existing
// raster mark), so the tab icon stays crisp at every size.
export const metadata: Metadata = {
  title: siteConfig.pageTitle,
  alternates: { canonical: `${siteConfig.siteUrl}/` },
  description: siteConfig.pageDescription,
  openGraph: {
    title: siteConfig.pageTitle,
    description: siteConfig.pageDescription,
    url: siteConfig.siteUrl,
    siteName: siteConfig.pageTitle,
    type: "website",
    images: [
      {
        url: `${siteConfig.siteUrl}/og-image.png`,
        width: 1440,
        height: 1024,
        alt: siteConfig.pageDescription,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.pageTitle,
    description: siteConfig.pageDescription,
    images: [`${siteConfig.siteUrl}/og-image.png`],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInit }} />
        {/* Title morph between pages (cross-document View Transitions). Classic inline script in <head>, so it is
            render-blocking and registers pagereveal before the first frame; it does nothing in browsers without them. */}
        <script dangerouslySetInnerHTML={{ __html: titleMorphBoot }} />
      </head>
      <body className="flex min-h-full flex-col">
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <SiteHeader />
        <div className="flex-1">{children}</div>
        <SiteFooter />
        <MotionBoot />
        <Analytics />
      </body>
    </html>
  );
}
