import type { Metadata } from "next";
import { SiteShell } from "@/components/psii/SiteShell";
import { getReleaseContext } from "@/lib/psii/data";
import "./globals.css";

export const metadata: Metadata = {
  title: "Private Sector Influence Index",
  description:
    "Public shell for the PSII Core v2 annual structural resilience index.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full bg-stone-50 text-slate-950">
        <SiteShell releaseContext={getReleaseContext()}>{children}</SiteShell>
      </body>
    </html>
  );
}
