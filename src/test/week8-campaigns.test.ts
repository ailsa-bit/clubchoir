import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const pageSource = readFileSync("src/pages/Campaigns.tsx", "utf8");

describe("Winter/Spring 2027 campaigns page reset", () => {
  it("offers no Fall 2026 campaign on the page", () => {
    expect(pageSource).not.toMatch(/fall-2026/i);
    expect(pageSource).not.toContain("Fall 2026");
  });

  it("starts the new session with an empty campaign list", () => {
    expect(pageSource).toMatch(/const SEGMENTS:[^=]*= \[\];/);
    expect(pageSource).toContain("Winter/Spring 2027 Email Campaigns");
  });
});
