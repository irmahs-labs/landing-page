"use client";

import { useCopy, useLanguage } from "@/lib/language";
import { CVS } from "@/lib/socials";

import { Window } from "./window";
import type { WindowFrame } from "./window";

const COPY = {
  en: {
    available: "Available immediately",
    cv: "Download CV",
    label: "Profile",
    languages: ["French", "English", "Khmer"],
    speaks: "Languages",
    role: "Creative Software Engineer",
  },
  fr: {
    available: "Disponible immédiatement",
    cv: "Télécharger mon CV",
    label: "Profil",
    languages: ["Français", "Anglais", "Khmer"],
    speaks: "Langues",
    role: "Ingénieure logiciel créative",
  },
};

/**
 * Who runs this desktop: her portrait, then whether she is free to start,
 * name and role, where, languages, and the CV
 */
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
        {/* Already small, and seen at once: no trip through next/image */}
        {/* oxlint-disable-next-line next/no-img-element */}
        <img
          alt=""
          className="profile__photo"
          height={686}
          src="/avatar.webp"
          width={480}
        />
        <div className="profile__text">
          <span className="profile__available">{t.available}</span>
          <div className="profile__group">
            <h2 className="profile__name">Irma Houver Sing</h2>
            <span className="profile__role">{t.role}</span>
          </div>
          <span>Courbevoie, Île-de-France</span>
          <ul aria-label={t.speaks} className="profile__languages">
            {t.languages.map((language) => (
              <li key={language}>{language}</li>
            ))}
          </ul>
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
