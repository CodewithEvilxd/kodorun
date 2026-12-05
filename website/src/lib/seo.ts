import type { Metadata } from "next";
import { KODORUN_PRODUCT } from "@/data/kodorun";

export const OG_IMAGE_PATH = "/images/kodorun-og.png";

export const DEFAULT_SITE_DESCRIPTION =
  "AI-powered mobile IDE and XChaCha20 V2 end-to-end encrypted remote development platform. Control Claude Code, Codex, OpenCode, Cursor, Gemini CLI, and Antigravity from iOS, Android, or Web while execution stays native on your machine.";

export function createRouteMetadata({
  title,
  description,
  path,
}: {
  title: string;
  description: string;
  path: string;
}): Metadata {
  const fullTitle = `${title} · ${KODORUN_PRODUCT.name}`;
  return {
    title,
    description,
    alternates: {
      canonical: path,
    },
    openGraph: {
      type: "website",
      siteName: KODORUN_PRODUCT.name,
      url: path,
      title: fullTitle,
      description,
      images: [
        {
          url: OG_IMAGE_PATH,
          width: 1200,
          height: 630,
          alt: `${KODORUN_PRODUCT.name} — ${KODORUN_PRODUCT.tagline}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [OG_IMAGE_PATH],
    },
  };
}
