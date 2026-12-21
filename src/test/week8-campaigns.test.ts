import { describe, expect, it } from "vitest";
import { FALL_VIDEO_KEYS, FALL_VIDEO_LOCATION, fallVideoLocation } from '@/lib/fall-showcase-campaign';
describe("New showcase campaigns preserve historical send tracking", () => {
  it("has separate keys per location, distinct from previous Fall campaigns", () => {
    const keys = Object.values(FALL_VIDEO_KEYS);
    expect(new Set(keys).size).toBe(4);
    expect(keys).not.toContain('fall-2026-confirmed-v1');
    expect(keys).not.toContain('fall-2026-showcase-week-montreal-v1');
  });
  it("pins each showcase campaign to its own location only", () => {
    for (const [segment, location] of Object.entries(FALL_VIDEO_LOCATION)) {
      expect(fallVideoLocation(segment)).toBe(location);
    }
    expect(fallVideoLocation('fall-paid')).toBeUndefined();
  });
});
