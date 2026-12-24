import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useNowPlaying } from "@/hooks/use-now-playing";
import type { NowPlaying } from "@/lib/spotify";
import { motion } from "@/test/setup";

import { Player } from "./player";

/** The player as the slot gives it Spotify's answers, asking while it shows */
const Playing = () => <Player nowPlaying={useNowPlaying(true)} />;

/** What /api/now-playing answers, for the player's polling */
const nowPlaying = (body: NowPlaying) =>
  vi.stubGlobal("fetch", () => Promise.resolve(Response.json(body)));

describe("Player", () => {
  it("has Tokkae sing in the cover while nothing plays", async () => {
    nowPlaying({ playing: false });
    const { container } = render(<Playing />);
    expect(await screen.findByText("Sings for you")).toBeDefined();
    expect(screen.getByText("Tokkae")).toBeDefined();
    // jsdom can't draw in 3D, so she is her pixel self
    await waitFor(() =>
      expect(container.querySelector(".cover .emote")).not.toBeNull()
    );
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

  it("changes Tokkae's mood with previous and next while it's quiet", async () => {
    nowPlaying({ playing: false });
    render(<Playing />);
    expect(await screen.findByText("Sings for you")).toBeDefined();

    const next = screen.getByRole("button", { name: "Next mood" });
    const moods = [];

    for (let i = 0; i < 4; i += 1) {
      fireEvent.click(next);
      moods.push(screen.getByText(/^Sings /u).textContent);
    }

    // Irma's order
    expect(moods).toEqual([
      "Sings angrily",
      "Sings through tears",
      "Sings happily",
      "Sings with love",
    ]);

    // Round the end, and back again
    fireEvent.click(next);
    expect(screen.getByText("Sings for you")).toBeDefined();
    fireEvent.click(screen.getByRole("button", { name: "Previous mood" }));
    expect(screen.getByText("Sings with love")).toBeDefined();
  });

  it("pauses Tokkae and has her sing again", async () => {
    nowPlaying({ playing: false });
    render(<Playing />);
    fireEvent.click(await screen.findByRole("button", { name: "Pause" }));
    fireEvent.click(screen.getByRole("button", { name: "Play" }));
    expect(screen.getByRole("button", { name: "Pause" })).toBeDefined();
  });

  it("waits for a press on play with reduced motion", async () => {
    motion.reduced = true;
    nowPlaying({ playing: false });
    render(<Playing />);
    fireEvent.click(await screen.findByRole("button", { name: "Play" }));
    expect(screen.getByRole("button", { name: "Pause" })).toBeDefined();
  });
});
