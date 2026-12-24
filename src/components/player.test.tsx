import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useNowPlaying } from "@/hooks/use-now-playing";
import type { NowPlaying } from "@/lib/spotify";

import { Player } from "./player";

/** The player as the slot gives it Spotify's answers, asking while it shows */
const Playing = () => <Player nowPlaying={useNowPlaying(true)} />;

/** What /api/now-playing answers, for the player's polling */
const nowPlaying = (body: NowPlaying) =>
  vi.stubGlobal("fetch", () => Promise.resolve(Response.json(body)));

const songs = () => document.querySelector<HTMLElement>(".songs");
const leaving = () => document.querySelector(".songs__leaving");

describe("Player", () => {
  it("has Tokkae sing in the cover while nothing plays", async () => {
    nowPlaying({ playing: false });
    const { container } = render(<Playing />);
    expect(await screen.findByText("Sings for you")).toBeDefined();
    expect(screen.getByText("Tokkae")).toBeDefined();
    expect(container.querySelector(".cover .emote")).not.toBeNull();
    expect(container.querySelector(".player-window.is-idle")).not.toBeNull();
  });

  it("shows the song, its cover and progress, linking to Spotify", async () => {
    nowPlaying({
      album: "Album",
      artist: "Someone",
      durationMs: 200_000,
      image: "https://i.scdn.co/image/ab67616d0000b2733bc0a1f2d4e5f6a7b8c9d0e1",
      playing: true,
      progressMs: 65_000,
      title: "A song",
      url: "https://open.spotify.com/track/1",
    });
    const { container } = render(<Playing />);
    const link = await screen.findByRole("link", { name: /A song/u });
    expect(link.getAttribute("href")).toBe("https://open.spotify.com/track/1");
    expect(link.getAttribute("target")).toBe("_blank");
    // Through irmahs.dev, so the browser never contacts Spotify
    expect(container.querySelector(".cover img")?.getAttribute("src")).toBe(
      "/api/now-playing/cover?id=ab67616d0000b2733bc0a1f2d4e5f6a7b8c9d0e1"
    );
    expect(screen.getByText("1:05")).toBeDefined();
    expect(screen.getByText("3:20")).toBeDefined();
    expect(container.querySelector(".emote")).toBeNull();
  });

  it("keeps the controls as decorations while music plays", async () => {
    nowPlaying({
      album: null,
      artist: "Someone",
      durationMs: 200_000,
      image: null,
      playing: true,
      progressMs: 0,
      title: "A song",
      url: "https://open.spotify.com/track/1",
    });
    render(<Playing />);
    await screen.findByText("A song");

    for (const name of ["Previous track", "Next track"]) {
      expect(screen.getByRole("button", { name }).getAttribute("title")).toBe(
        "coming soon"
      );
    }
  });

  it("steps through Tokkae's songs with previous and next while it's quiet", async () => {
    nowPlaying({ playing: false });
    render(<Playing />);
    expect(await screen.findByText("Sings for you")).toBeDefined();

    const next = screen.getByRole("button", { name: "Next song" });
    const moods = [];

    for (let i = 0; i < 9; i += 1) {
      fireEvent.click(next);
      moods.push(screen.getByText(/^Sings /u).textContent);
    }

    expect(moods).toEqual([
      "Sings with joy",
      "Sings happily",
      "Sings with love",
      "Sings heartbroken",
      "Sings angrily",
      "Sings in a rage",
      "Sings under dark clouds",
      "Sings through tears",
      "Sings peacefully",
    ]);

    // Round the end, and back again
    fireEvent.click(next);
    expect(screen.getByText("Sings for you")).toBeDefined();
    fireEvent.click(screen.getByRole("button", { name: "Previous song" }));
    expect(screen.getByText("Sings peacefully")).toBeDefined();
  });

  it("slides one song away as the next slides in, from the side it's on", async () => {
    nowPlaying({ playing: false });
    render(<Playing />);
    await screen.findByText("Sings for you");

    // The first one is simply there
    expect(songs()?.dataset.from).toBeUndefined();
    expect(leaving()).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Next song" }));
    expect(songs()?.dataset.from).toBe("right");
    expect(document.querySelectorAll(".emote")).toHaveLength(2);

    // However fast, only the last one is still leaving
    fireEvent.click(screen.getByRole("button", { name: "Previous song" }));
    expect(songs()?.dataset.from).toBe("left");
    expect(document.querySelectorAll(".emote")).toHaveLength(2);

    // jsdom has no AnimationEvent, so React listens for the old name there
    act(() => {
      leaving()?.dispatchEvent(
        new Event("webkitAnimationEnd", { bubbles: true })
      );
    });
    expect(document.querySelectorAll(".emote")).toHaveLength(1);
  });
});
