import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, IBM_Plex_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { ThemeScript } from "@/components/layout/ThemeScript";
import { Navbar } from "@/components/layout/Navbar";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { BottomScrollBlur } from "@/components/layout/BottomScrollBlur";
import { KODORUN_PRODUCT } from "@/data/kodorun";
import { DEFAULT_SITE_DESCRIPTION, OG_IMAGE_PATH } from "@/lib/seo";

const displayFont = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-display",
  weight: ["500", "600", "700"],
});

const sansFont = IBM_Plex_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  weight: ["400", "500", "600"],
});

const monoFont = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  weight: ["400", "500", "600"],
});

const DEFAULT_TITLE = `${KODORUN_PRODUCT.name} — ${KODORUN_PRODUCT.tagline}`;

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#eef4fb" },
    { media: "(prefers-color-scheme: dark)", color: "#0b111b" },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(KODORUN_PRODUCT.siteUrl),
  applicationName: KODORUN_PRODUCT.name,
  title: {
    default: DEFAULT_TITLE,
    template: `%s · ${KODORUN_PRODUCT.name}`,
  },
  description: DEFAULT_SITE_DESCRIPTION,
  keywords: [
    "KodoRun",
    "mobile IDE",
    "remote development",
    "Claude Code",
    "Codex CLI",
    "Cursor Agent",
    "Gemini CLI",
    "Antigravity",
    "XChaCha20 E2EE",
    "Rust PTY",
  ],
  authors: [{ name: "KodoRun Contributors", url: KODORUN_PRODUCT.githubUrl }],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    siteName: KODORUN_PRODUCT.name,
    title: DEFAULT_TITLE,
    description: DEFAULT_SITE_DESCRIPTION,
    images: [
      {
        url: OG_IMAGE_PATH,
        width: 1200,
        height: 630,
        alt: DEFAULT_TITLE,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: DEFAULT_TITLE,
    description:
      "Control Claude Code, Codex, Cursor, Gemini CLI, and Antigravity from your phone over XChaCha20 V2 E2EE while execution stays on your machine.",
    images: [OG_IMAGE_PATH],
  },
  icons: {
    icon: "/images/kodorun-icon.png",
    apple: "/images/kodorun-icon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${displayFont.variable} ${sansFont.variable} ${monoFont.variable} dark`}
      suppressHydrationWarning
    >
      <head>
        <ThemeScript />
      </head>
      <body className="relative min-h-screen bg-[var(--page-bg)] text-[var(--text-primary)] antialiased">
        <Navbar />
        <main className="relative z-10">{children}</main>
        <SiteFooter />
        <BottomScrollBlur />
      </body>
    </html>
  );
}
