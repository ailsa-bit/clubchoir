import { describe, expect, it } from "vitest";
import { melodyGroupForWeek, partsHarmonyGroupForWeek } from "@/lib/song-harmony";

describe("Winter/Spring 2027 song harmony groups", () => {
  it("uses Blue for parts/harmony on odd learning weeks", () => {
    expect([1, 3, 5, 7, 9].map(partsHarmonyGroupForWeek)).toEqual([
      "blue", "blue", "blue", "blue", "blue",
    ]);
  });

  it("uses Pink for parts/harmony on even learning weeks", () => {
    expect([2, 4, 6, 8, 10].map(partsHarmonyGroupForWeek)).toEqual([
      "pink", "pink", "pink", "pink", "pink",
    ]);
  });

  it("assigns melody to the other group", () => {
    for (let week = 1; week <= 10; week += 1) {
      expect(melodyGroupForWeek(week)).toBe(
        partsHarmonyGroupForWeek(week) === "blue" ? "pink" : "blue",
      );
    }
  });
});
