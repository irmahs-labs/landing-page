import type { Language } from "./language";

export type MoodId = "angry" | "default" | "happy" | "love" | "sad";

export interface Mood {
  /** The colour behind Tokkae */
  cover: string;
  /** How she sings, in both languages */
  how: Record<Language, string>;
  id: MoodId;
}

const mood = (id: MoodId, cover: string, en: string, fr: string): Mood => ({
  cover,
  how: { en, fr },
  id,
});

/**
 * Tokkae's moods for the music window while Spotify is quiet, in the order
 * previous and next step through them.
 */
export const MOODS = [
  mood("default", "#eef3cf", "for you", "pour vous"),
  mood("angry", "#cfa598", "angrily", "en colère"),
  mood("sad", "#aebdca", "through tears", "en pleurant"),
  mood("happy", "#cdeaf2", "happily", "joyeusement"),
  mood("love", "#fbdcdc", "with love", "avec amour"),
] as const;
