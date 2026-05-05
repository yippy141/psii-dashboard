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

export function SiteShell({ children, releaseContext }: SiteShellProps) {
  return (
    <div className="min-h-screen">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-slate-950 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to content
      </a>
      <SampleDataBanner releaseContext={releaseContext} />
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 py-5 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <Link href="/" className="group inline-flex flex-col">
            <span className="text-sm font-semibold uppercase text-slate-500">
              PSII
            </span>
            <span className="text-xl font-semibold text-slate-950">
              Private Sector Influence Index
            </span>
          </Link>
          <nav aria-label="Primary navigation">
            <ul className="flex flex-wrap gap-2 text-sm font-medium text-slate-700">
              {navItems.map((item) => (
                <li key={item.href}>
                  <Link
                    className="inline-flex rounded-md px-3 py-2 transition hover:bg-slate-100 hover:text-slate-950"
                    href={item.href}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </header>
      <main id="main">{children}</main>
      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-8 text-sm text-slate-600 sm:px-6 lg:px-8">
          <p className="font-medium text-slate-800">
            PSII Core v2 is an annual structural index. PSII Published v1 remains archival.
          </p>
          <p>
            Scores are resilience-oriented: higher means more resilient and less structurally susceptible. They do not prove actual influence events.
          </p>
        </div>
      </footer>
    </div>
  );
}
