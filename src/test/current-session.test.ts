import { describe, expect, it } from "vitest";
import { sessionSongForTitle, songWeekForTitle } from "@/data/currentSession";

describe("Current session schedule song links", () => {
  it("resolves the stored French-song placeholders to the chosen song's resource week", () => {
    expect(songWeekForTitle("French song (to be determined)")).toBe(7);
    expect(songWeekForTitle("French song (to be decided)")).toBe(7);
    expect(sessionSongForTitle("Pour un instant")?.artist).toBe("Harmonium");
  });
});
