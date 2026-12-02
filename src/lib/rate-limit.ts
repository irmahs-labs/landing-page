import "server-only";

const WINDOW_MS = 60_000;

/** Questions one visitor can ask a minute, so nobody runs up the bill */
export const MAX_PER_WINDOW = 8;

/**
 * A limit of `max` requests a minute for each visitor, with its own count:
 * calling the function asks whether this visitor may make another one now,
 * counting it if so.
 */
export const createRateLimit = (max: number) => {
  // When each visitor's current window started and how much of it they've used
  const visitors = new Map<string, { count: number; start: number }>();

  return (visitor: string, now = Date.now()): boolean => {
    // Forget windows that have run out, so the map doesn't grow forever
    for (const [key, entry] of visitors) {
      if (now - entry.start >= WINDOW_MS) {
        visitors.delete(key);
      }
    }

    const entry = visitors.get(visitor);

    if (!entry) {
      visitors.set(visitor, { count: 1, start: now });

      return true;
    }

    if (entry.count >= max) {
      return false;
    }

    entry.count += 1;

    return true;
  };
};

/** Whether this visitor may ask the chat another question now, counting it if so */
export const allowRequest = createRateLimit(MAX_PER_WINDOW);

/**
 * Questions the chat answers in a day, from every visitor together. The
 * per-visitor limit can't stop many addresses at once; this caps what a day
 * can cost, whoever asks. OpenRouter's own credit limit on the key is the
 * backstop behind it.
 */
export const MAX_PER_DAY = 200;

/**
 * A limit of `max` requests a UTC day, shared by everyone: calling the
 * function asks whether one more may go now, counting it if so.
 */
export const createDailyCap = (max: number) => {
  let day = "";
  let count = 0;

  return (now = Date.now()): boolean => {
    const today = new Date(now).toISOString().slice(0, 10);

    if (today !== day) {
      day = today;
      count = 0;
    }

    if (count >= max) {
      return false;
    }

    count += 1;

    return true;
  };
};

/** Whether the chat may answer one more question today, counting it if so */
export const allowToday = createDailyCap(MAX_PER_DAY);
