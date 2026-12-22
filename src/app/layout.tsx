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

// The browser's bar in the top bar's colour
export const viewport: Viewport = { themeColor: "#1b3a33" };

// <html lang> before the first paint, from the visitor's language, shared by
// every irmahs.dev app, which src/lib/language.ts keeps from here
const LANGUAGE_SCRIPT = `try {
  var lang = (document.cookie.match(/(?:^|; )lang=(en|fr)(?:;|$)/) || [])[1] ||
    localStorage.getItem("lang");
  if (lang === "en" || lang === "fr") document.documentElement.lang = lang;
} catch (e) {}`;

// The script sets lang on <html> before React hydrates, hence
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
        dangerouslySetInnerHTML={{ __html: LANGUAGE_SCRIPT }}
      />
    </head>
    <body>{children}</body>
  </html>
);

export default RootLayout;
