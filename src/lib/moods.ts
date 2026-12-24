import type { Language } from "./language";
import type { Anim } from "./tokkae";

export type MoodId = "angry" | "default" | "happy" | "love" | "sad";

export interface Mood {
  /** Its pixel animation, for browsers that can't draw in 3D */
  anim: Anim;
  /** The colour behind Tokkae */
  cover: string;
  /** How she sings, in both languages */
  how: Record<Language, string>;
  id: MoodId;
}

const mood = (
  id: MoodId,
  anim: Anim,
  cover: string,
  en: string,
  fr: string
): Mood => ({ anim, cover, how: { en, fr }, id });

/**
 * Tokkae's moods for the music window while Spotify is quiet, in the order
 * previous and next step through them.
 */
export const MOODS = [
  mood("default", "sing", "#eef3cf", "for you", "pour vous"),
  mood("angry", "singAnger", "#cfa598", "angrily", "en colère"),
  mood("sad", "singSadness", "#aebdca", "through tears", "en pleurant"),
  mood("happy", "singHappiness", "#cdeaf2", "happily", "joyeusement"),
  mood("love", "singLove", "#fbdcdc", "with love", "avec amour"),
] as const;
