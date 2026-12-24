"use client";

import { memo, useMemo, useState } from "react";
import type { ReactNode } from "react";

import { saveStored, useStored } from "@/hooks/use-stored-choice";
import { addToCalendar } from "@/lib/festival-calendar/add-to-calendar";
import { agendaFrom } from "@/lib/festival-calendar/agenda";
import type { AgendaEntry } from "@/lib/festival-calendar/agenda";
import { occasionsIn } from "@/lib/festival-calendar/festivals";
import type { GroupId, Occasion } from "@/lib/festival-calendar/festivals";
import {
  CALENDARS,
  CALENDARS_KEY,
  SECTIONS,
  calendarsFrom,
  toggleCalendar,
} from "@/lib/festival-calendar/groups";
import type { CalendarId } from "@/lib/festival-calendar/groups";
import { formatClock, formatDay } from "@/lib/festival-calendar/sky/format";
import { say } from "@/lib/festival-calendar/sky/french";
import {
  fullMoonName,
  moonMonth,
  PHASE_EMOJI,
} from "@/lib/festival-calendar/sky/moon";
import type { MoonDay } from "@/lib/festival-calendar/sky/moon";
import {
  dayKey,
  daysInMonth,
  keyOf,
  localTimeZone,
  wallTimeAt,
  weekdayOf,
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
    nextEvent: "Next event",
    months: "Months",
    nothing: "Nothing else this month",
    previous: "Previous month",
    previousEvent: "Previous event",
    title: "Calendar",
    today: "Today",
  },
  fr: {
    add: (name: string) => `Ajouter ${name} à votre agenda`,
    calendars: "Calendriers",
    choose: "Choisir vos calendriers",
    done: "fini",
    frenchDate: "date française",
    label: "Calendrier des fêtes",
    next: "Mois suivant",
    nextEvent: "Événement suivant",
    months: "Mois",
    nothing: "Plus rien ce mois-ci",
    previous: "Mois précédent",
    previousEvent: "Événement précédent",
    title: "Calendrier",
    today: "Aujourd’hui",
  },
};

/** "Sat 10 Oct" */
const SHORT = { day: "numeric", month: "short", weekday: "short" } as const;

/** "Thursday 24 December", for screen readers */
const LONG = { day: "numeric", month: "long", weekday: "long" } as const;

/** How many months before and after this one the arrows go */
const MONTHS_AWAY = 12;

/** Emoji that fit on the button beside its name, on the narrowest window */
const EMOJI_ON_BUTTON = 7;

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
  const saved = useStored(CALENDARS_KEY);

  return useMemo(() => calendarsFrom(saved), [saved]);
};

/** A festival on the list: its emoji, name, days, and a way to add it */
const OccasionRow = ({
  isShown,
  occasion,
}: {
  isShown: boolean;
  occasion: Occasion;
}) => {
  const language = useLanguage();
  const t = useCopy(COPY);
  const { end, festival, start } = occasion;
  const name = festival.name[language];

  return (
    <li className="cal-item" data-shown={isShown}>
      <span aria-hidden="true" className="cal-item__mark" title={name}>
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

/** "Cold Moon", or the phase when it has no name of its own */
const phaseNameOf = (moon: MoonDay, timeZone: string) =>
  say(
    moon.phase === "Full Moon" && moon.exact
      ? fullMoonName(moon.exact, timeZone)
      : moon.phase
  );

/** A moon phase on the list: the Moon as it looks, its name and its time */
const PhaseRow = ({
  day,
  isShown,
  timeZone,
}: {
  day: MoonDay;
  isShown: boolean;
  timeZone: string;
}) => (
  <li className="cal-item" data-shown={isShown}>
    <span
      aria-hidden="true"
      className="cal-item__mark"
      title={phaseNameOf(day, timeZone)}
    >
      {PHASE_EMOJI[day.phase]}
    </span>
    <span className="cal-item__text">
      <span className="cal-item__name">{phaseNameOf(day, timeZone)}</span>
      <span className="cal-item__when">
        {formatDay(day.key, SHORT)}
        {day.exact ? `, ${formatClock(day.exact, timeZone)}` : ""}
      </span>
    </span>
  </li>
);

/** The calendars to pick, in place of the month while open */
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
      <div className="cal-picker__sections">
        {SECTIONS.map((section) => (
          <section aria-label={section.name[language]} key={section.id}>
            <h3 className="cal-picker__heading">{section.name[language]}</h3>
            <ul className="cal-picker__list">
              {CALENDARS.filter(
                (calendar) => calendar.section === section.id
              ).map((calendar) => (
                <li key={calendar.id}>
                  <button
                    aria-pressed={chosen.includes(calendar.id)}
                    className="btn cal-chip"
                    onClick={() => onToggle(calendar.id)}
                    type="button"
                  >
                    <span aria-hidden="true" title={calendar.name[language]}>
                      {calendar.emoji}
                    </span>
                    {calendar.name[language]}
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <button className="btn cal-done" onClick={onDone} type="button">
        <svg aria-hidden="true" viewBox="0 0 24 24">
          <path d="M5 12.5 L10 17.5 L19 7" />
        </svg>
        {t.done}
      </button>
    </fieldset>
  );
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

/**
 * What a day has on: the festivals that start on it and its moon phase, then
 * the festivals that started before and still hold.
 */
const on = (entries: readonly AgendaEntry[], day: string) => [
  ...entries.filter((entry) => entry.key === day),
  ...entries.filter(
    (entry) =>
      entry.kind === "occasion" && entry.key < day && entry.occasion.end >= day
  ),
];

/** Monday to Sunday, short, as the language writes them */
const weekdays = (language: keyof typeof LOCALES) =>
  Array.from({ length: 7 }, (_, i) =>
    // 1 January 2024 was a Monday
    new Date(Date.UTC(2024, 0, 1 + i)).toLocaleDateString(LOCALES[language], {
      timeZone: "UTC",
      weekday: "short",
    })
  );

/** The month's days in weeks from Monday, null where another month's would be */
const weeksOf = (year: number, month: number) => {
  // From Monday, where weekdayOf counts from Sunday
  const before = (weekdayOf(keyOf(year, month, 1)) + 6) % 7;

  const days: (number | null)[] = [
    ...Array.from({ length: before }, () => null),
    ...Array.from({ length: daysInMonth(year, month) }, (_, i) => i + 1),
  ];

  return Array.from({ length: Math.ceil(days.length / 7) }, (_, week) =>
    Array.from({ length: 7 }, (__, i) => days[week * 7 + i] ?? null)
  );
};

/**
 * A day on the grid: its number over the emoji of the first thing on it, and
 * how many more there are.
 */
const Day = ({
  day,
  entries,
  isPicked,
  isToday,
  onPick,
  timeZone,
}: {
  day: string;
  entries: readonly AgendaEntry[];
  isPicked: boolean;
  isToday: boolean;
  onPick: () => void;
  timeZone: string;
}) => {
  const language = useLanguage();

  const number = (
    <span className="cal-day__number">{Number(day.slice(-2))}</span>
  );

  const [first] = entries;

  if (!first) {
    return (
      <span aria-current={isToday ? "date" : undefined} className="cal-day">
        {number}
      </span>
    );
  }

  const names = entries.map((entry) =>
    entry.kind === "moon"
      ? phaseNameOf(entry.moon, timeZone)
      : entry.occasion.festival.name[language]
  );

  return (
    <button
      aria-current={isToday ? "date" : undefined}
      aria-label={`${formatDay(day, LONG)}: ${names.join(", ")}`}
      aria-pressed={isPicked}
      className="cal-day"
      onClick={onPick}
      title={names.join(", ")}
      type="button"
    >
      {number}
      <span aria-hidden="true" className="cal-day__marks">
        {first.kind === "moon"
          ? PHASE_EMOJI[first.moon.phase]
          : first.occasion.festival.emoji}
        {entries.length > 1 ? (
          <span className="cal-day__more">+{entries.length - 1}</span>
        ) : null}
      </span>
    </button>
  );
};

/** The emoji of the calendars picked, on the button that changes them */
const ChooseButton = ({
  chosen,
  onChoose,
}: {
  chosen: readonly CalendarId[];
  onChoose: () => void;
}) => {
  const language = useLanguage();
  const t = useCopy(COPY);

  return (
    <button className="btn cal-choose" onClick={onChoose} type="button">
      {chosen.length > 0 ? (
        <span aria-hidden="true" className="cal-choose__emoji">
          {CALENDARS.filter(({ id }) => chosen.includes(id))
            .slice(0, EMOJI_ON_BUTTON)
            .map(({ emoji, id, name }) => (
              <span key={id} title={name[language]}>
                {emoji}
              </span>
            ))}
          {chosen.length > EMOJI_ON_BUTTON ? "…" : ""}
        </span>
      ) : null}
      {t.calendars}
    </button>
  );
};

/**
 * A month at a time: its days in a grid, each with the emoji of what's on it,
 * over a list that names it all, or on a phone one at a time. The list is
 * what's coming, from today in this month and from the first in any other;
 * pressing a day shows that day alone, and pressing it again brings the list
 * back.
 */
const MonthView = ({
  chosen,
  moment,
  setPicking,
  timeZone,
}: {
  chosen: readonly CalendarId[];
  /** Any moment of today: the same one until tomorrow */
  moment: Date;
  setPicking: (picking: boolean) => void;
  timeZone: string;
}) => {
  const language = useLanguage();
  const t = useCopy(COPY);
  const [offset, setOffset] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  // The one a phone shows of the list
  const [at, setAt] = useState(0);
  const today = dayKey(moment, timeZone);
  const { month, year } = wallTimeAt(moment, timeZone);
  const shown = monthAfter(year, month, offset);
  const first = keyOf(shown.year, shown.month, 1);
  const groups = useMemo(() => new Set<GroupId>(chosen), [chosen]);

  // A month at most: cheap enough to work out when something changes
  const occasions = occasionsIn(shown.year, shown.month, groups);
  const moons = moonMonth(shown.year, shown.month, timeZone);
  const all = agendaFrom(first, occasions, moons);

  const listed = picked
    ? on(all, picked)
    : agendaFrom(offset === 0 ? today : first, occasions, moons);

  const pick = (day: string | null) => {
    setPicked(day);
    setAt(0);
  };

  const show = (to: number) => {
    setOffset(Math.min(MONTHS_AWAY, Math.max(-MONTHS_AWAY, to)));
    pick(null);
  };

  // The list gets shorter at midnight
  const current = Math.min(at, listed.length - 1);

  const step = (label: string, to: number, isBack: boolean) =>
    listed.length > 1 ? (
      <button
        aria-label={label}
        className="btn pager-btn cal-step"
        disabled={to < 0 || to >= listed.length}
        onClick={() => setAt(to)}
        title={label}
        type="button"
      >
        <Arrow back={isBack} />
      </button>
    ) : null;

  return (
    <>
      <nav aria-label={t.months} className="cal-month">
        <button
          aria-label={t.previous}
          className="btn pager-btn"
          disabled={offset === -MONTHS_AWAY}
          onClick={() => show(offset - 1)}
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
          disabled={offset === MONTHS_AWAY}
          onClick={() => show(offset + 1)}
          title={t.next}
          type="button"
        >
          <Arrow />
        </button>
      </nav>
      <table className="cal-grid">
        <thead>
          <tr>
            {weekdays(language).map((name) => (
              <th key={name} scope="col">
                {name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeksOf(shown.year, shown.month).map((week) => (
            <tr key={week.find((day) => day !== null)}>
              {week.map((day, i) => {
                const key = day && keyOf(shown.year, shown.month, day);

                return (
                  // oxlint-disable-next-line react/no-array-index-key -- a column is its weekday
                  <td key={i}>
                    {key ? (
                      <Day
                        day={key}
                        entries={on(all, key)}
                        isPicked={key === picked}
                        isToday={key === today}
                        onPick={() => pick(key === picked ? null : key)}
                        timeZone={timeZone}
                      />
                    ) : null}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <div aria-live="polite" className="cal-list">
        {step(t.previousEvent, current - 1, true)}
        {listed.length > 0 ? (
          <ul className="cal-items">
            {listed.map((entry, i) =>
              entry.kind === "moon" ? (
                <PhaseRow
                  day={entry.moon}
                  isShown={i === current}
                  key={`moon|${entry.key}`}
                  timeZone={timeZone}
                />
              ) : (
                <OccasionRow
                  isShown={i === current}
                  key={`${entry.occasion.festival.id}|${entry.occasion.start}`}
                  occasion={entry.occasion}
                />
              )
            )}
          </ul>
        ) : (
          <p className="cal-nothing">{t.nothing}</p>
        )}
        {step(t.nextEvent, current + 1, false)}
      </div>
      <div className="cal-foot">
        <ChooseButton chosen={chosen} onChoose={() => setPicking(true)} />
        {offset === 0 ? null : (
          <button
            className="btn cal-done"
            onClick={() => show(0)}
            type="button"
          >
            {t.today}
          </button>
        )}
      </div>
    </>
  );
};

/** Drawn again when something in it changes, not at every tick of the clock */
const Month = memo(MonthView);

/**
 * The Festival Calendar, which came over from Mini Games: a month of the
 * calendars the visitor picked, moons and festivals.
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
  // The clock ticks every second, and a month is too much to redraw as often
  const today = now ? dayKey(now, timeZone) : null;
  const [day, setDay] = useState(now);

  if (now && today !== (day && dayKey(day, timeZone))) {
    setDay(now);
  }

  let body: ReactNode = <div aria-busy="true" className="cal-loading" />;

  if (picking) {
    body = (
      <Picker
        chosen={chosen}
        onDone={() => setPicking(false)}
        onToggle={toggleSaved}
      />
    );
  } else if (day) {
    body = (
      <Month
        chosen={chosen}
        moment={day}
        setPicking={setPicking}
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
