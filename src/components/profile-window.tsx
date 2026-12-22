"use client";

import { useCopy, useLanguage } from "@/lib/language";
import { CVS } from "@/lib/socials";

import { LotusIcon } from "./icons";
import { Window } from "./window";
import type { WindowFrame } from "./window";

const COPY = {
  en: {
    cv: "Download CV",
    label: "Profile",
    languages: "French · English · Khmer",
    role: "Fullstack Software Engineer",
  },
  fr: {
    cv: "Télécharger mon CV",
    label: "Profil",
    languages: "Français · Anglais · Khmer",
    role: "Développeuse fullstack",
  },
};

/** Who runs this desktop: name, role, where, which languages, and the CV */
export const ProfileWindow = ({ frame }: { frame?: WindowFrame }) => {
  const t = useCopy(COPY);
  const cv = CVS[useLanguage()];

  return (
    <Window
      className="profile-window"
      frame={frame}
      label={t.label}
      title={t.label}
    >
      <div className="profile">
        <div className="profile__photo">
          <LotusIcon size={64} />
        </div>
        <div className="profile__text">
          <h2 className="profile__name">Irma Houver Sing</h2>
          <span className="profile__role">{t.role}</span>
          <span>Courbevoie, Île-de-France</span>
          <span>{t.languages}</span>
          <a className="profile__cv" download={cv.file} href={cv.href}>
            <svg aria-hidden="true" viewBox="0 0 24 24">
              <path d="M12 4 V15 M7 10.5 L12 15.5 L17 10.5 M5 20 H19" />
            </svg>
            {t.cv}
          </a>
        </div>
      </div>
    </Window>
  );
};
