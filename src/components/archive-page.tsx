"use client";

import Link from "next/link";
import { useState } from "react";

import { useStoredChoice } from "@/hooks/use-stored-choice";
import { ARCHIVE, DEVICES, MODES, pictureOf, shotsIn } from "@/lib/archive";
import type { Device, Mode, Version } from "@/lib/archive";
import { LOCALES, useCopy, useLanguage } from "@/lib/language";

import { DeviceToggle, Glyph, ModeSwitch } from "./archive-toggles";
import { Backdrop } from "./backdrop";
import { Footer } from "./footer";
import { Header } from "./header";

const COPY = {
  en: {
    back: "← back to irmahs.dev",
    only: { dark: "Dark only", light: "Light only" },
    title: "Archive",
  },
  fr: {
    back: "← retour à irmahs.dev",
    only: { dark: "Sombre uniquement", light: "Clair uniquement" },
    title: "Archives",
  },
};

const SIZES = {
  desktop: { height: 900, width: 1440 },
  phone: { height: 1688, width: 780 },
} as const;

interface VersionCardProps {
  app: string;
  device: Device;
  mode: Mode;
  version: Version;
}

/** One look: its picture, the others to pick from under it, its month and tech */
const VersionCard = ({
  app,
  device,
  mode: wanted,
  version,
}: VersionCardProps) => {
  const language = useLanguage();
  const t = useCopy(COPY);
  const [picked, setPicked] = useState<string | null>(null);
  const { mode, shots } = shotsIn(version, wanted);
  // The same page in the other mode, when it has one
  const shown = shots.find((shot) => shot.scene === picked) ?? shots[0];

  const month = new Date(`${version.since}-01T00:00:00Z`).toLocaleDateString(
    LOCALES[language],
    { month: "long", timeZone: "UTC", year: "numeric" }
  );

  if (!shown) {
    return null;
  }

  const picture = pictureOf(shown, mode, device);

  return (
    <li className="archive__version">
      <a
        className="archive__shot"
        data-device={device}
        href={picture}
        rel="noreferrer"
        target="_blank"
      >
        {/* Already small: next/image would only add a trip to the server */}
        {/* oxlint-disable-next-line nextjs/no-img-element */}
        <img
          alt={`${app}, ${version.name[language]}: ${shown.label[language]}`}
          loading="lazy"
          src={picture}
          {...SIZES[device]}
        />
      </a>
      <h4>{version.name[language]}</h4>
      <p className="archive__month">
        <time dateTime={version.since}>{month}</time>
        {mode === wanted ? null : (
          <span title={t.only[mode]}>
            <Glyph name={mode} />
            <span className="sr-only">{t.only[mode]}</span>
          </span>
        )}
      </p>
      <ul className="archive__tech">
        {version.tech.map((tech) => (
          <li key={tech}>{tech}</li>
        ))}
      </ul>
      {shots.length > 1 && (
        <div className="archive__thumbs" data-device={device}>
          {shots.map((shot) => (
            <button
              aria-label={shot.label[language]}
              aria-pressed={shot === shown}
              key={shot.scene}
              onClick={() => setPicked(shot.scene)}
              title={shot.label[language]}
              type="button"
            >
              {/* oxlint-disable-next-line nextjs/no-img-element */}
              <img
                alt=""
                loading="lazy"
                src={pictureOf(shot, mode, device, true)}
                {...SIZES[device]}
              />
            </button>
          ))}
        </div>
      )}
    </li>
  );
};

/** How each app has looked over time, oldest to newest. Unlisted. */
export const ArchivePage = () => {
  const t = useCopy(COPY);
  const [mode, saveMode] = useStoredChoice("archive-mode", MODES, "dark");

  const [device, saveDevice] = useStoredChoice(
    "archive-device",
    DEVICES,
    "desktop"
  );

  return (
    <>
      <Backdrop phase={null} rainy={false} />
      <div className="page">
        <Header />
        <main className="archive">
          <Link className="legal__back" href="/">
            {t.back}
          </Link>
          <h2 className="legal__title">{t.title}</h2>
          <div className="archive__toggles">
            <ModeSwitch mode={mode} onPick={saveMode} />
            <DeviceToggle device={device} onPick={saveDevice} />
          </div>
          {ARCHIVE.map((app) => (
            <section className="archive__app" key={app.name}>
              <h3>{app.name}</h3>
              <ol>
                {app.versions.map((version) => (
                  <VersionCard
                    app={app.name}
                    device={device}
                    key={version.name.en}
                    mode={mode}
                    version={version}
                  />
                ))}
              </ol>
            </section>
          ))}
        </main>
        <Footer />
      </div>
    </>
  );
};
