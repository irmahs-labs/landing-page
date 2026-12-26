"use client";

import { PROJECTS } from "@/lib/apps";
import { useCopy, useLanguage } from "@/lib/language";

import { Art } from "./icons";
import { Window } from "./window";
import type { WindowFrame } from "./window";

const COPY = {
  en: { label: "Projects", newTab: "(opens in a new tab)" },
  fr: { label: "Projets", newTab: "(s’ouvre dans un nouvel onglet)" },
};

/**
 * The apps that aren't in the dock. One with no way back to irmahs.dev opens
 * in a new tab, the others in this one.
 */
export const ProjectsWindow = ({ frame }: { frame?: WindowFrame }) => {
  const language = useLanguage();
  const t = useCopy(COPY);

  return (
    <Window
      className="projects-window"
      frame={frame}
      label={t.label}
      title={t.label}
    >
      <ul className="projects">
        {PROJECTS.map((app) => (
          <li key={app.href}>
            <a
              className="project"
              href={app.href}
              rel={app.newTab ? "noreferrer" : undefined}
              target={app.newTab ? "_blank" : undefined}
              title={app.desc[language]}
            >
              <Art className="project__folder" size={64} src={app.icon} />
              {app.name}
              {app.newTab && <span className="sr-only"> {t.newTab}</span>}
            </a>
          </li>
        ))}
      </ul>
    </Window>
  );
};
