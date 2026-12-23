/** The hour in a time zone, from 0 to 24, seconds included. */
export const hourIn = (timeZone: string, now: Date) => {
  const parts = new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    hourCycle: "h23",
    minute: "2-digit",
    timeZone,
  }).formatToParts(now);

  const read = (type: "hour" | "minute") =>
    Number(parts.find((part) => part.type === type)?.value);

  return read("hour") + read("minute") / 60 + now.getSeconds() / 3600;
};

const WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

/** The day of the week in a time zone: 0 is Monday. */
export const weekdayIn = (timeZone: string, now: Date) =>
  WEEK.indexOf(
    new Intl.DateTimeFormat("en-GB", { timeZone, weekday: "short" }).format(now)
  );
