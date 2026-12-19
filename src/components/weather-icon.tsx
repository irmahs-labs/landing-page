import type { ReactNode } from "react";

import type { WeatherSky } from "@/lib/weather";

/** The skies drawn twice, with the sun by day and the moon by night */
const DAY_AND_NIGHT = new Set<WeatherSky>([
  "clear",
  "mostly-clear",
  "partly-cloudy",
  "showers",
]);

type IconName =
  | `${"clear" | "mostly-clear" | "partly-cloudy" | "showers"}-${"day" | "night"}`
  | Exclude<WeatherSky, "clear" | "mostly-clear" | "partly-cloudy" | "showers">;

// One icon for each kind of weather, on a 24 × 24 grid: a #2f3b34 outline
// and flat pastel fills. Fog's bars and drizzle's dashes are an outline
// with a white or blue line inside, as the snowflakes are, so they show on
// Dark Matcha too.
const ICONS: Record<IconName, ReactNode> = {
  // a sun on its own
  "clear-day": (
    <>
      <path
        fill="none"
        d="M 20.632 12 L 22.4 12 M 18.104 18.104 L 19.354 19.354 M 12 20.632 L 12 22.4 M 5.896 18.104 L 4.646 19.354 M 3.368 12 L 1.6 12 M 5.896 5.896 L 4.646 4.646 M 12 3.368 L 12 1.6 M 18.104 5.896 L 19.354 4.646"
      />
      <circle cx="12" cy="12" r="6.24" fill="#f2d27a" />
    </>
  ),
  // a crescent moon and a star
  "clear-night": (
    <>
      <path
        fill="#fff3cf"
        d="M 10.4 2.4 C 5.045 3.24 1.37 8.175 2.21 13.635 C 3.05 19.2 8.405 22.665 13.655 21.72 C 17.54 21.09 20.48 18.36 21.425 14.58 C 13.865 17.31 7.355 9.96 10.4 2.4 Z"
      />
      <path
        fill="#fff3cf"
        d="M 17 1.6 Q 17.6 5.1 20.6 5.6 Q 17.6 6.2 17 9.6 Q 16.3 6.2 13.4 5.6 Q 16.3 5.1 17 1.6 Z"
      />
    </>
  ),
  // a big sun, a small cloud
  "mostly-clear-day": (
    <>
      <path
        fill="none"
        d="M 17.97 10.8 L 19.5 10.8 M 15.782 16.082 L 16.864 17.164 M 10.5 18.27 L 10.5 19.8 M 5.218 16.082 L 4.136 17.164 M 3.03 10.8 L 1.5 10.8 M 5.218 5.518 L 4.136 4.436 M 10.5 3.33 L 10.5 1.8 M 15.782 5.518 L 16.864 4.436"
      />
      <circle cx="10.5" cy="10.8" r="5.4" fill="#f2d27a" />
      <path
        fill="#f7f8de"
        d="M 12.79 21.84 C 11.24 21.84 10 20.662 10 19.112 C 10 17.624 11.178 16.446 12.728 16.446 C 14.03 13.346 18.68 13.78 19.362 16.88 C 21.16 16.632 22.4 17.872 22.4 19.36 C 22.4 20.786 21.284 21.84 19.92 21.84 Z"
      />
    </>
  ),
  // a big moon, a small cloud
  "mostly-clear-night": (
    <>
      <path
        fill="#fff3cf"
        d="M 9.76 2 C 4.813 2.776 1.418 7.335 2.194 12.379 C 2.97 17.52 7.917 20.721 12.767 19.848 C 16.356 19.266 19.072 16.744 19.945 13.252 C 12.961 15.774 6.947 8.984 9.76 2 Z"
      />
      <path
        fill="#f7f8de"
        d="M 12.79 21.84 C 11.24 21.84 10 20.662 10 19.112 C 10 17.624 11.178 16.446 12.728 16.446 C 14.03 13.346 18.68 13.78 19.362 16.88 C 21.16 16.632 22.4 17.872 22.4 19.36 C 22.4 20.786 21.284 21.84 19.92 21.84 Z"
      />
    </>
  ),
  // a sun half behind a cloud
  "partly-cloudy-day": (
    <>
      <path
        fill="none"
        d="M 15.874 9.8 L 17.2 9.8 M 13.978 14.378 L 14.915 15.315 M 9.4 16.274 L 9.4 17.6 M 4.822 14.378 L 3.885 15.315 M 2.926 9.8 L 1.6 9.8 M 4.822 5.222 L 3.885 4.285 M 9.4 3.326 L 9.4 2 M 13.978 5.222 L 14.915 4.285"
      />
      <circle cx="9.4" cy="9.8" r="4.68" fill="#f2d27a" />
      <path
        fill="#f7f8de"
        d="M 8.14 22.04 C 5.84 22.04 4 20.292 4 17.992 C 4 15.784 5.748 14.036 8.048 14.036 C 9.98 9.436 16.88 10.08 17.892 14.68 C 20.56 14.312 22.4 16.152 22.4 18.36 C 22.4 20.476 20.744 22.04 18.72 22.04 Z"
      />
    </>
  ),
  // a moon half behind a cloud
  "partly-cloudy-night": (
    <>
      <path
        fill="#fff3cf"
        d="M 7.62 3.2 C 3.846 3.792 1.256 7.27 1.848 11.118 C 2.44 15.04 6.214 17.482 9.914 16.816 C 12.652 16.372 14.724 14.448 15.39 11.784 C 10.062 13.708 5.474 8.528 7.62 3.2 Z"
      />
      <path
        fill="#f7f8de"
        d="M 8.14 22.04 C 5.84 22.04 4 20.292 4 17.992 C 4 15.784 5.748 14.036 8.048 14.036 C 9.98 9.436 16.88 10.08 17.892 14.68 C 20.56 14.312 22.4 16.152 22.4 18.36 C 22.4 20.476 20.744 22.04 18.72 22.04 Z"
      />
    </>
  ),
  // a sun behind a cloud, and drops
  "showers-day": (
    <>
      <path
        fill="none"
        d="M 13.604 7.75 L 14.7 7.75 M 12.035 11.535 L 12.811 12.311 M 8.25 13.104 L 8.25 14.2 M 2.897 7.75 L 1.8 7.75 M 4.465 3.965 L 3.689 3.189 M 8.25 2.397 L 8.25 1.3 M 12.035 3.965 L 12.811 3.189"
      />
      <circle cx="8.25" cy="7.75" r="3.87" fill="#f2d27a" />
      <path
        fill="#f7f8de"
        d="M 8.505 16.23 C 6.28 16.23 4.5 14.539 4.5 12.314 C 4.5 10.178 6.191 8.487 8.416 8.487 C 10.285 4.037 16.96 4.66 17.939 9.11 C 20.52 8.754 22.3 10.534 22.3 12.67 C 22.3 14.717 20.698 16.23 18.74 16.23 Z"
      />
      <path
        fill="#4a7fc0"
        d="M 8.592 17.907 Q 9.32 22.639 7.045 21.911 Q 4.588 21.092 8.592 17.907 Z"
      />
      <path
        fill="#4a7fc0"
        d="M 13.792 17.907 Q 14.52 22.639 12.245 21.911 Q 9.788 21.092 13.792 17.907 Z"
      />
      <path
        fill="#4a7fc0"
        d="M 18.992 17.907 Q 19.72 22.639 17.445 21.911 Q 14.988 21.092 18.992 17.907 Z"
      />
    </>
  ),
  // a moon behind a cloud, and drops
  "showers-night": (
    <>
      <path
        fill="#fff3cf"
        d="M 7.38 1.6 C 3.759 2.168 1.274 5.505 1.842 9.197 C 2.41 12.96 6.031 15.303 9.581 14.664 C 12.208 14.238 14.196 12.392 14.835 9.836 C 9.723 11.682 5.321 6.712 7.38 1.6 Z"
      />
      <path
        fill="#f7f8de"
        d="M 8.505 16.23 C 6.28 16.23 4.5 14.539 4.5 12.314 C 4.5 10.178 6.191 8.487 8.416 8.487 C 10.285 4.037 16.96 4.66 17.939 9.11 C 20.52 8.754 22.3 10.534 22.3 12.67 C 22.3 14.717 20.698 16.23 18.74 16.23 Z"
      />
      <path
        fill="#4a7fc0"
        d="M 8.592 17.907 Q 9.32 22.639 7.045 21.911 Q 4.588 21.092 8.592 17.907 Z"
      />
      <path
        fill="#4a7fc0"
        d="M 13.792 17.907 Q 14.52 22.639 12.245 21.911 Q 9.788 21.092 13.792 17.907 Z"
      />
      <path
        fill="#4a7fc0"
        d="M 18.992 17.907 Q 19.72 22.639 17.445 21.911 Q 14.988 21.092 18.992 17.907 Z"
      />
    </>
  ),
  // two clouds
  overcast: (
    <>
      <path
        fill="#f7f8de"
        d="M 5.135 13.56 C 3.06 13.56 1.4 11.983 1.4 9.908 C 1.4 7.916 2.977 6.339 5.052 6.339 C 6.795 2.189 13.02 2.77 13.933 6.92 C 16.34 6.588 18 8.248 18 10.24 C 18 12.149 16.506 13.56 14.68 13.56 Z"
      />
      <path
        fill="#f7f8de"
        d="M 8.03 20.28 C 5.68 20.28 3.8 18.494 3.8 16.144 C 3.8 13.888 5.586 12.102 7.936 12.102 C 9.91 7.402 16.96 8.06 17.994 12.76 C 20.72 12.384 22.6 14.264 22.6 16.52 C 22.6 18.682 20.908 20.28 18.84 20.28 Z"
      />
    </>
  ),
  // a cloud over white mist bars
  fog: (
    <>
      <path
        fill="#f7f8de"
        d="M 6.5 13.4 C 4 13.4 2 11.5 2 9 C 2 6.6 3.9 4.7 6.4 4.7 C 8.5 -0.3 16 0.4 17.1 5.4 C 20 5 22 7 22 9.4 C 22 11.7 20.2 13.4 18 13.4 Z"
      />
      <path
        fill="none"
        strokeWidth="3.6"
        d="M 4 17 L 17 17 M 7 21.4 L 20 21.4"
      />
      <path
        fill="none"
        stroke="#ffffff"
        strokeWidth="0.84"
        d="M 4 17 L 17 17 M 7 21.4 L 20 21.4"
      />
    </>
  ),
  // a cloud and short blue dashes
  drizzle: (
    <>
      <path
        fill="#f7f8de"
        d="M 6.5 14.6 C 4 14.6 2 12.7 2 10.2 C 2 7.8 3.9 5.9 6.4 5.9 C 8.5 0.9 16 1.6 17.1 6.6 C 20 6.2 22 8.2 22 10.6 C 22 12.9 20.2 14.6 18 14.6 Z"
      />
      <path
        fill="none"
        strokeWidth="3.4"
        d="M 7.6 17.9 L 6.6 19.9 M 12.6 18.9 L 11.6 20.9 M 17.6 17.9 L 16.6 19.9"
      />
      <path
        fill="none"
        stroke="#4a7fc0"
        strokeWidth="1.3"
        d="M 7.6 17.9 L 6.6 19.9 M 12.6 18.9 L 11.6 20.9 M 17.6 17.9 L 16.6 19.9"
      />
    </>
  ),
  // a cloud and big drops
  rain: (
    <>
      <path
        fill="#f7f8de"
        d="M 6.5 13.55 C 4 13.55 2 11.65 2 9.15 C 2 6.75 3.9 4.85 6.4 4.85 C 8.5 -0.15 16 0.55 17.1 5.55 C 20 5.15 22 7.15 22 9.55 C 22 11.85 20.2 13.55 18 13.55 Z"
      />
      <path
        fill="#4a7fc0"
        d="M 8.4 16.05 Q 8.6 23.05 5.5 22.05 Q 2.5 20.85 8.4 16.05 Z"
      />
      <path
        fill="#4a7fc0"
        d="M 13.9 16.05 Q 14.1 23.05 11 22.05 Q 8 20.85 13.9 16.05 Z"
      />
      <path
        fill="#4a7fc0"
        d="M 19.4 16.05 Q 19.6 23.05 16.5 22.05 Q 13.5 20.85 19.4 16.05 Z"
      />
    </>
  ),
  // a cloud and two snowflakes
  snow: (
    <>
      <path
        fill="#f7f8de"
        d="M 6.5 13.4 C 4 13.4 2 11.5 2 9 C 2 6.6 3.9 4.7 6.4 4.7 C 8.5 -0.3 16 0.4 17.1 5.4 C 20 5 22 7 22 9.4 C 22 11.7 20.2 13.4 18 13.4 Z"
      />
      <path
        fill="none"
        strokeWidth="3.55"
        d="M 7.25 15.95 L 7.25 21.55 M 4.83 17.35 L 9.67 20.15 M 4.83 20.15 L 9.67 17.35"
      />
      <g stroke="#ffffff">
        <path
          fill="none"
          strokeWidth="0.79"
          d="M 7.25 15.95 L 7.25 21.55 M 4.83 17.35 L 9.67 20.15 M 4.83 20.15 L 9.67 17.35"
        />
      </g>
      <path
        fill="none"
        strokeWidth="3.55"
        d="M 16.75 15.95 L 16.75 21.55 M 14.33 17.35 L 19.17 20.15 M 14.33 20.15 L 19.17 17.35"
      />
      <g stroke="#ffffff">
        <path
          fill="none"
          strokeWidth="0.79"
          d="M 16.75 15.95 L 16.75 21.55 M 14.33 17.35 L 19.17 20.15 M 14.33 20.15 L 19.17 17.35"
        />
      </g>
    </>
  ),
  // a cloud, a bolt and drops
  thunderstorm: (
    <>
      <path
        fill="#f7f8de"
        d="M 6.5 13.7 C 4 13.7 2 11.8 2 9.3 C 2 6.9 3.9 5 6.4 5 C 8.5 0 16 0.7 17.1 5.7 C 20 5.3 22 7.3 22 9.7 C 22 12 20.2 13.7 18 13.7 Z"
      />
      <path
        fill="#4a7fc0"
        d="M 6.5 16.25 Q 7.3 21.45 4.8 20.65 Q 2.1 19.75 6.5 16.25 Z"
      />
      <path
        fill="#4a7fc0"
        d="M 20.1 16.25 Q 20.9 21.45 18.4 20.65 Q 15.7 19.75 20.1 16.25 Z"
      />
      <path
        fill="#f0675c"
        d="M 11 11.9 L 15.3 11.9 L 13.2 16 L 15.6 16 L 9.7 22.7 L 10.9 18 L 8.5 18 Z"
      />
    </>
  ),
};

const iconName = (sky: WeatherSky, isDay: boolean): IconName => {
  if (DAY_AND_NIGHT.has(sky)) {
    // SAFETY: the four skies in DAY_AND_NIGHT each have a day and a night icon
    return `${sky}-${isDay ? "day" : "night"}` as IconName;
  }

  // SAFETY: every other sky has a single icon under its own name
  return sky as IconName;
};

/** The sky's icon, with the sun or the moon as the hour has it */
export const WeatherIcon = ({
  isDay,
  sky,
}: {
  isDay: boolean;
  sky: WeatherSky;
}) => (
  <svg
    aria-hidden="true"
    className="wx"
    data-icon={iconName(sky, isDay)}
    stroke="#2f3b34"
    strokeLinecap="round"
    strokeLinejoin="round"
    strokeWidth="1.38"
    viewBox="0 0 24 24"
  >
    {ICONS[iconName(sky, isDay)]}
  </svg>
);
