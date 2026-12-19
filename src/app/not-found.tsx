import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main" className="mx-auto flex w-full max-w-3xl flex-col items-start px-5 py-24 sm:px-6">
      <p className="font-mono text-sm text-accent-text">404</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground">That tool isn&apos;t here</h1>
      <p className="mt-3 text-muted">It may have moved, or it isn&apos;t published yet.</p>
      <Link href="/" className="mt-8 inline-flex min-h-11 items-center rounded-[var(--radius-md)] bg-accent px-4 text-sm font-semibold text-on-accent">
        Browse all tools
      </Link>
    </main>
  );
}
