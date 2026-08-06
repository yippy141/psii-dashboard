import Link from "next/link";
import type { ReactNode } from "react";
import type { ReleaseContext } from "@/lib/psii/types";
import { SampleDataBanner } from "./SampleDataBanner";

const navItems = [
  { href: "/", label: "Overview" },
  { href: "/explorer", label: "Explorer" },
  { href: "/methodology", label: "Methodology" },
  { href: "/downloads", label: "Downloads" },
];

type SiteShellProps = {
  children: ReactNode;
  releaseContext: ReleaseContext;
};

/* The dark rail is the "deep water" register from CONSTITUTION 3.1. It runs
   across every page so the product reads as one instrument rather than a set
   of documents with a dashboard bolted on. */
export function SiteShell({ children, releaseContext }: SiteShellProps) {
  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:bg-ink focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-paper"
      >
        Skip to content
      </a>

      <header className="border-b border-deep-rule bg-deep">
        <div className="mx-auto flex max-w-[95rem] flex-col gap-3 px-4 py-3 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
          <Link href="/" className="group flex items-center gap-3">
            <svg
              width="26"
              height="26"
              viewBox="0 0 48 48"
              aria-hidden
              className="shrink-0"
            >
              <circle
                cx="24"
                cy="24"
                r="22"
                fill="none"
                stroke="var(--tide)"
                strokeWidth="2"
              />
              <circle
                cx="24"
                cy="24"
                r="12"
                fill="none"
                stroke="var(--oxblood-soft)"
                strokeWidth="2"
              />
              <circle cx="24" cy="24" r="3" fill="var(--deep-ink)" />
              <line
                x1="24"
                y1="2"
                x2="24"
                y2="46"
                stroke="var(--deep-ink-2)"
                strokeWidth="1.25"
              />
            </svg>
            <span className="leading-tight">
              <span className="block font-serif text-[1.05rem] text-deep-ink">
                Private Sector Influence Index
              </span>
              <span className="mono block text-[10px] uppercase tracking-[0.12em] text-deep-ink-2">
                Core v2 · {releaseContext.release.release_tag} · ref year{" "}
                {releaseContext.release.reference_year ?? "not set"}
              </span>
            </span>
          </Link>

          <nav aria-label="Primary">
            <ul className="flex flex-wrap gap-1">
              {navItems.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="mono inline-flex px-2.5 py-2 text-[11px] uppercase tracking-[0.1em] text-deep-ink-2 transition-colors duration-150 hover:text-deep-ink"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </header>

      <SampleDataBanner releaseContext={releaseContext} />

      <main id="main" className="flex-1">
        {children}
      </main>

      <footer className="border-t border-rule bg-paper-2">
        <div className="mx-auto grid max-w-[95rem] gap-2 px-4 py-7 text-[12px] leading-relaxed text-ink-2 sm:px-6">
          <p className="font-medium text-ink">
            PSII Core v2 is an annual structural index. PSII Published v1 remains
            archival and separate.
          </p>
          <p>
            Scores are resilience-oriented: higher means more resilient and less
            structurally susceptible. They do not prove that any actor influenced
            any specific decision.
          </p>
        </div>
      </footer>
    </div>
  );
}
