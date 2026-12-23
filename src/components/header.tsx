"use client";

import type { ReactNode } from "react";

import { useCopy } from "@/lib/language";

import { AccountButton } from "./account-button";
import { Art, EyeIcon } from "./icons";
import { LanguageToggle } from "./language-toggle";

const COPY = {
  en: {
    here: "People on the page now",
    online: "online",
  },
  fr: {
    here: "Personnes sur la page en ce moment",
    online: "en ligne",
  },
};

interface HeaderProps {
  /** The page's own controls, in the middle */
  children?: ReactNode;
  /** How many are on the page now, once the server has said */
  online?: number | null;
}

/** How many are on the page now */
const Online = ({ count }: { count: number }) => {
  const t = useCopy(COPY);

  return (
    <span className="online" title={t.here}>
      <EyeIcon /> {count} <span className="online__word">{t.online}</span>
    </span>
  );
};

/**
 * The bar across the top: the icon and the site's name, which is the page's
 * heading, the page's controls in the middle, then who's here, the language
 * and the account.
 */
export const Header = ({ children, online = null }: HeaderProps) => (
  <header className="top-bar">
    <div className="top-bar__home">
      <Art size={38} src="/icons/gecko.webp" />
      <h1 className="top-bar__name">irmahs.dev</h1>
    </div>
    {children}
    <div className="top-bar__end">
      {online === null ? null : <Online count={online} />}
      <LanguageToggle />
      <AccountButton />
    </div>
  </header>
);
