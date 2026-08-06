import type { Metadata } from "next";
import { IBM_Plex_Mono, IBM_Plex_Sans, Newsreader } from "next/font/google";
import { SiteShell } from "@/components/psii/SiteShell";
import { getReleaseContext } from "@/lib/psii/data";
import "./globals.css";

/* Typography roles are fixed by CONSTITUTION section 3.2:
   Newsreader carries the analysis, Plex Sans carries the interface chrome,
   Plex Mono marks the evidence layer. */
const newsreader = Newsreader({
  subsets: ["latin"],
  variable: "--font-newsreader",
  display: "swap",
});

const plexSans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-plex-sans",
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-plex-mono",
  display: "swap",
});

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
    <html
      lang="en"
      className={`${newsreader.variable} ${plexSans.variable} ${plexMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-paper text-ink">
        <SiteShell releaseContext={getReleaseContext()}>{children}</SiteShell>
      </body>
    </html>
  );
}
