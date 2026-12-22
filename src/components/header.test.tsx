import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { Header } from "./header";

beforeEach(() => {
  // Nobody signed in, as the account service answers
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue({ json: () => Promise.resolve(null), ok: true })
  );
});

describe("Header", () => {
  it("names the site as the page's heading", () => {
    render(<Header />);
    expect(
      screen.getByRole("heading", { level: 1, name: "irmahs.dev" })
    ).toBeDefined();
  });

  it("says how many are on the page, once the server has", () => {
    render(<Header online={3} />);
    expect(screen.getByTitle("People on the page now").textContent).toBe(
      " 3 online"
    );
  });

  it("puts the page's controls in the middle", () => {
    render(
      <Header>
        <button type="button">Paris</button>
      </Header>
    );
    expect(screen.getByRole("button", { name: "Paris" })).toBeDefined();
  });

  it("ends with the sign-in pill once the session is known", async () => {
    render(<Header />);
    const signIn = await screen.findByRole("link", { name: "sign in" });
    expect(signIn.className).toBe("account");
    expect(signIn.getAttribute("href")).toContain("/sign-in?redirect=");
  });
});
