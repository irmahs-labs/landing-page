"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import type { ReactNode } from "react";

import { saveStored, subscribeStored } from "@/hooks/use-stored-choice";
import { addToCalendar } from "@/lib/festival-calendar/add-to-calendar";
import { agendaFrom } from "@/lib/festival-calendar/agenda";
import { occasionsIn } from "@/lib/festival-calendar/festivals";
import type { GroupId, Occasion } from "@/lib/festival-calendar/festivals";
import {
  CALENDARS,
  CALENDARS_KEY,
  calendarsFrom,
  toggleCalendar,
} from "@/lib/festival-calendar/groups";
import type { CalendarId } from "@/lib/festival-calendar/groups";
import { formatClock, formatDay } from "@/lib/festival-calendar/sky/format";
import { say } from "@/lib/festival-calendar/sky/french";
import { fullMoonName, moonMonth } from "@/lib/festival-calendar/sky/moon";
import type { MoonDay } from "@/lib/festival-calendar/sky/moon";
import { MoonGlyph } from "@/lib/festival-calendar/sky/moon-glyph";
import {
  dayKey,
  localTimeZone,
  wallTimeAt,
} from "@/lib/festival-calendar/sky/time";
import { useCopy, useLanguage } from "@/lib/language";
import { LOCALES } from "@/lib/language-state";
import { store } from "@/lib/storage";

import { Window } from "./window";
import type { WindowFrame } from "./window";

const COPY = {
  en: {
    add: (name: string) => `Add ${name} to your calendar`,
    calendars: "Calendars",
    choose: "Pick your calendars",
    done: "done",
    frenchDate: "French date",
    label: "Festival calendar",
    next: "Next month",
    page: (n: number, of: number) => `Page ${n} of ${of}`,
    months: "Months",
    pages: "Pages",
    previous: "Previous month",
    title: "Calendar",
  },
  fr: {
    add: (name: string) => `Ajouter ${name} à votre agenda`,
    calendars: "Calendriers",
    choose: "Choisir vos calendriers",
    done: "fini",
    frenchDate: "date française",
    label: "Calendrier des fêtes",
    next: "Mois suivant",
    page: (n: number, of: number) => `Page ${n} sur ${of}`,
    months: "Mois",
    pages: "Pages",
    previous: "Mois précédent",
    title: "Calendrier",
  },
};

/** "Sat 10 Oct" */
const SHORT = { day: "numeric", month: "short", weekday: "short" } as const;

/** How many months past this one the arrows go */
const MONTHS_AHEAD = 12;

const CalendarIcon = () => (
  <svg aria-hidden="true" viewBox="0 0 24 24">
    <path d="M5 5 H19 A1 1 0 0 1 20 6 V19 A1 1 0 0 1 19 20 H5 A1 1 0 0 1 4 19 V6 A1 1 0 0 1 5 5 Z M4 10 H20 M8 3 V7 M16 3 V7 M12 13 V17 M10 15 H14" />
  </svg>
);

/** Adds or takes off a calendar, from what is saved right now, so presses quicker than a render all count */
const toggleSaved = (id: CalendarId) => {
  const latest = calendarsFrom(store.get(CALENDARS_KEY));
  saveStored(CALENDARS_KEY, JSON.stringify(toggleCalendar(latest, id)));
};

/** The calendars the visitor picked, kept in this browser */
const useChosenCalendars = () => {
  const saved = useSyncExternalStore(
    subscribeStored,
    () => store.get(CALENDARS_KEY),
    () => null
  );

  return useMemo(() => calendarsFrom(saved), [saved]);
};

/** A festival on the list: its mark, name, days, and a way to add it */
const OccasionRow = ({ occasion }: { occasion: Occasion }) => {
  const language = useLanguage();
  const t = useCopy(COPY);
  const { end, festival, start } = occasion;
  const name = festival.name[language];

  return (
    <li className="cal-item">
      <span aria-hidden="true" className="cal-item__mark">
        {festival.emoji}
      </span>
      <span className="cal-item__text">
        <span className="cal-item__name">
          {name}
          {festival.frenchDate ? "*" : ""}
        </span>
        <span className="cal-item__when">
          {start === end
            ? formatDay(start, SHORT)
            : `${formatDay(start)} – ${formatDay(end)}`}
          {festival.frenchDate ? (
            <small className="cal-item__note">*{t.frenchDate}</small>
          ) : null}
        </span>
      </span>
      <button
        aria-label={t.add(name)}
        className="btn ctl cal-item__add"
        onClick={() => addToCalendar(occasion, language)}
        title={t.add(name)}
        type="button"
      >
        <CalendarIcon />
      </button>
    </li>
  );
};

/** A moon phase on the list: the Moon as it looks, its name and its time */
const PhaseRow = ({ day, timeZone }: { day: MoonDay; timeZone: string }) => (
  <li className="cal-item">
    <span className="cal-item__mark">
      <MoonGlyph angle={day.angle} size={22} />
    </span>
    <span className="cal-item__text">
      <span className="cal-item__name">
        {say(
          day.phase === "Full Moon" && day.exact
            ? fullMoonName(day.exact, timeZone)
            : day.phase
        )}
      </span>
      <span className="cal-item__when">
        {formatDay(day.key, SHORT)}
        {day.exact ? `, ${formatClock(day.exact, timeZone)}` : ""}
      </span>
    </span>
  </li>
);

/** The calendars to pick, in place of the list while open */
const Picker = ({
  chosen,
  onDone,
  onToggle,
}: {
  chosen: readonly CalendarId[];
  onDone: () => void;
  onToggle: (id: CalendarId) => void;
}) => {
  const language = useLanguage();
  const t = useCopy(COPY);

  return (
    <fieldset className="cal-picker">
      <legend className="cal-picker__title">{t.choose}</legend>
      <ul className="cal-picker__list">
        {CALENDARS.map((calendar) => (
          <li key={calendar.id}>
            <button
              aria-pressed={chosen.includes(calendar.id)}
              className="btn cal-chip"
              onClick={() => onToggle(calendar.id)}
              type="button"
            >
              <span aria-hidden="true">{calendar.emoji}</span>
              {calendar.name[language]}
            </button>
          </li>
        ))}
      </ul>
      <button className="btn cal-done" onClick={onDone} type="button">
        {t.done}
      </button>
    </fieldset>
  );
};

/** How tall one line of the list is, and the gap between two, in pixels (see .cal-item) */
const ITEM_H = 44;
const ITEM_GAP = 6;

/** How many list lines fit in the element's height, as it changes */
const useLinesThatFit = () => {
  const ref = useRef<HTMLDivElement>(null);
  const [lines, setLines] = useState(1);

  useEffect(() => {
    const element = ref.current;

    if (!element) {
      return;
    }

    const observer = new ResizeObserver(([entry]) => {
      if (entry) {
        setLines(
          Math.max(
            1,
            Math.floor(
              (entry.contentRect.height + ITEM_GAP) / (ITEM_H + ITEM_GAP)
            )
          )
        );
      }
    });

    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  return { lines, ref };
};

/** The month `offset` months after this one, as year and month */
const monthAfter = (year: number, month: number, offset: number) => {
  const index = year * 12 + (month - 1) + offset;

  return { month: (index % 12) + 1, year: Math.floor(index / 12) };
};

/** "November", or "January 2027" once the year is not this one */
const monthName = (
  language: keyof typeof LOCALES,
  shown: { month: number; year: number },
  thisYear: number
) => {
  const options: Intl.DateTimeFormatOptions = {
    month: "long",
    timeZone: "UTC",
  };

  if (shown.year !== thisYear) {
    options.year = "numeric";
  }

  return new Date(Date.UTC(shown.year, shown.month - 1, 1)).toLocaleDateString(
    LOCALES[language],
    options
  );
};

const Arrow = ({ back }: { back?: boolean }) => (
  <svg aria-hidden="true" viewBox="0 0 24 24">
    <path
      d={
        back ? "M19 12 H5 M11 6 L5 12 L11 18" : "M5 12 H19 M13 6 L19 12 L13 18"
      }
    />
  </svg>
);

/** The dots under the list, one a page, the page shown pressed */
const PageDots = ({
  onPick,
  page,
  pages,
}: {
  onPick: (page: number) => void;
  page: number;
  pages: number;
}) => {
  const t = useCopy(COPY);

  return (
    <nav aria-label={t.pages} className="cal-pages">
      {pages > 1
        ? Array.from({ length: pages }, (_, i) => (
            <button
              aria-current={i === page ? "page" : undefined}
              aria-label={t.page(i + 1, pages)}
              className="cal-dot"
              // oxlint-disable-next-line react/no-array-index-key -- a page is its number
              key={i}
              onClick={() => onPick(i)}
              type="button"
            />
          ))
        : null}
    </nav>
  );
};

/**
 * What's on in the calendars picked, a month at a time: festivals and the
 * Moon's exact phases in date order, from today in this month and from the
 * first in the months after. The arrows move a month; when more lines than
 * fit the window, which is the player's size, the dots turn the page.
 */
const Upcoming = ({
  chosen,
  now,
  onChoose,
  timeZone,
}: {
  chosen: readonly CalendarId[];
  now: Date;
  onChoose: () => void;
  timeZone: string;
}) => {
  const language = useLanguage();
  const t = useCopy(COPY);
  const { lines, ref } = useLinesThatFit();
  const [offset, setOffset] = useState(0);
  const [page, setPage] = useState(0);
  const today = dayKey(now, timeZone);
  const { month, year } = wallTimeAt(now, timeZone);
  const shown = monthAfter(year, month, offset);
  const groups = useMemo(() => new Set<GroupId>(chosen), [chosen]);

  // A month at most: cheap enough to work out each render
  const entries = agendaFrom(
    offset === 0
      ? today
      : `${shown.year}-${String(shown.month).padStart(2, "0")}-01`,
    occasionsIn(shown.year, shown.month, groups),
    // The Moon is always on, so no month is ever empty
    moonMonth(shown.year, shown.month, timeZone)
  );

  const pages = Math.max(1, Math.ceil(entries.length / lines));
  // The window can grow while on a later page
  const onPage = Math.min(page, pages - 1);

  const move = (by: number) => {
    setOffset((o) => Math.min(MONTHS_AHEAD, Math.max(0, o + by)));
    setPage(0);
  };

  return (
    <>
      <nav aria-label={t.months} className="cal-month">
        <button
          aria-label={t.previous}
          className="btn pager-btn"
          disabled={offset === 0}
          onClick={() => move(-1)}
          title={t.previous}
          type="button"
        >
          <Arrow back />
        </button>
        <h2 aria-live="polite" className="cal-heading">
          {monthName(language, shown, year)}
        </h2>
        <button
          aria-label={t.next}
          className="btn pager-btn"
          disabled={offset === MONTHS_AHEAD}
          onClick={() => move(1)}
          title={t.next}
          type="button"
        >
          <Arrow />
        </button>
      </nav>
      <div aria-live="polite" className="cal-list" ref={ref}>
        <ul className="cal-items">
          {entries
            .slice(onPage * lines, (onPage + 1) * lines)
            .map((entry) =>
              entry.kind === "moon" ? (
                <PhaseRow
                  day={entry.moon}
                  key={`moon|${entry.key}`}
                  timeZone={timeZone}
                />
              ) : (
                <OccasionRow
                  key={`${entry.occasion.festival.id}|${entry.occasion.start}`}
                  occasion={entry.occasion}
                />
              )
            )}
        </ul>
      </div>
      <PageDots onPick={setPage} page={onPage} pages={pages} />
      <div className="cal-foot">
        <button className="btn cal-choose" onClick={onChoose} type="button">
          {t.calendars}
        </button>
      </div>
    </>
  );
};

/**
 * The Festival Calendar, which came over from Mini Games: what's coming up
 * in the calendars the visitor picked (moons and festivals), as many as fit.
 */
export const CalendarWindow = ({
  frame,
  now,
}: {
  frame?: WindowFrame;
  now: Date | null;
}) => {
  const t = useCopy(COPY);
  const chosen = useChosenCalendars();
  const timeZone = useMemo(() => localTimeZone(), []);
  const [picking, setPicking] = useState(false);

  let body: ReactNode = <div aria-busy="true" className="cal-loading" />;

  if (picking) {
    body = (
      <Picker
        chosen={chosen}
        onDone={() => setPicking(false)}
        onToggle={toggleSaved}
      />
    );
  } else if (now) {
    body = (
      <Upcoming
        chosen={chosen}
        now={now}
        onChoose={() => setPicking(true)}
        timeZone={timeZone}
      />
    );
  }

  return (
    <Window
      className="calendar-window"
      label={t.label}
      title={t.title}
      frame={frame}
    >
      <div className="side-body">{body}</div>
    </Window>
  );
};
