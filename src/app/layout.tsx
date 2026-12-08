import type { Metadata, Viewport } from "next";
import { Fredoka, Kantumruy_Pro, Nunito_Sans } from "next/font/google";
import type { ReactNode } from "react";

import "./globals.css";

const fredoka = Fredoka({
  subsets: ["latin"],
  variable: "--font-fredoka",
  weight: ["400", "500", "600", "700"],
});

// Reading text: links, bubbles and supporting lines
const nunitoSans = Nunito_Sans({
  subsets: ["latin"],
  variable: "--font-nunito-sans",
  weight: ["400", "500", "600", "700"],
});

const kantumruy = Kantumruy_Pro({
  subsets: ["khmer"],
  variable: "--font-kantumruy",
  weight: ["400", "500", "600"],
});

const description =
  "Irma, a fullstack software engineer based in Paris, and her little corner of the web, with her trusty gecko, Tokkae.";

export const metadata: Metadata = {
  description,
  metadataBase: new URL("https://irmahs.dev"),
  // The link preview in chats and social apps; the image is opengraph-image.jpg
  openGraph: {
    description,
    siteName: "irmahs.dev",
    title: "Irma Houver Sing",
    type: "website",
    url: "/",
  },
  title: "Home · Irma Houver Sing",
  twitter: { card: "summary_large_image" },
};

// The browser's bar in the page's colours: Light Matcha's ground, and Dark
// Matcha's header
export const viewport: Viewport = {
  themeColor: [
    { color: "#f3f1c8", media: "(prefers-color-scheme: light)" },
    { color: "#2f3d34", media: "(prefers-color-scheme: dark)" },
  ],
};

// Light or Dark Matcha before the first paint: the saved choice, or else the
// device's setting. src/lib/theme.ts takes over from here. And <html lang>
// from the visitor's language, shared by every irmahs.dev app, which
// src/lib/language.ts keeps.
const THEME_SCRIPT = `try {
  var saved = localStorage.getItem("theme");
  document.documentElement.dataset.theme =
    saved === "light" || saved === "dark"
      ? saved
      : matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light";
} catch (e) {
  document.documentElement.dataset.theme = "light";
}
try {
  var lang = (document.cookie.match(/(?:^|; )lang=(en|fr)(?:;|$)/) || [])[1] ||
    localStorage.getItem("lang");
  if (lang === "en" || lang === "fr") document.documentElement.lang = lang;
} catch (e) {}`;

// The script sets data-theme on <html> before React hydrates, hence
// suppressHydrationWarning there
const RootLayout = ({ children }: { children: ReactNode }) => (
  <html
    className={`${fredoka.variable} ${nunitoSans.variable} ${kantumruy.variable}`}
    lang="en"
    suppressHydrationWarning
  >
    <head>
      <script
        // oxlint-disable-next-line react/no-danger -- a fixed string of ours, not user input
        dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }}
      />
    </head>
    <body>{children}</body>
  </html>
);

export default RootLayout;
