import { describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { rpc: mocks.rpc } }));

import { addTrialWaitlistEntry, LOCATION_GOALS, paidTowardGoal, roomBeforeGoal, TrialWaitlistEntry, waitlistForLocation } from "@/lib/trial-waitlist";

const entry = (id: string, location: TrialWaitlistEntry["location"], created_at: string): TrialWaitlistEntry => ({
  id, location, created_at, first_name: id, last_name: "Singer", email: `${id}@example.com`, source: "manual", notes: "",
});

describe("location trial waitlist rules", () => {
  it("uses Ailsa's desired registration number for each location", () => {
    expect(LOCATION_GOALS).toEqual({ Montreal: 100, Hudson: 50, "Saint-Hubert": 50, "Pointe-Claire": 100 });
  });

  it("counts only paid members toward the goal, not unpaid registrations", () => {
    const count = { paid: 7, newMembers: 30, returningMembers: 34, registered: 57 };
    expect(paidTowardGoal(count)).toBe(7);
    expect(paidTowardGoal(undefined)).toBe(0);
  });

  it("shows room below the goal and never a negative number above it", () => {
    expect(roomBeforeGoal(64, 100)).toBe(36);
    expect(roomBeforeGoal(50, 50)).toBe(0);
    expect(roomBeforeGoal(105, 100)).toBe(0);
  });

  it("keeps each location separate and orders its queue first come, first served", () => {
    const entries = [
      entry("third", "Montreal", "2026-12-19T12:00:00Z"),
      entry("other-location", "Hudson", "2026-12-19T10:00:00Z"),
      entry("second", "Montreal", "2026-12-19T11:00:00Z"),
      entry("first", "Montreal", "2026-12-19T10:00:00Z"),
    ];
    expect(waitlistForLocation(entries, "Montreal").map(item => item.id)).toEqual(["first", "second", "third"]);
  });

  it("adds a manual entry to the chosen location without linking a registration", async () => {
    mocks.rpc.mockResolvedValue({ data: "waitlist-1", error: null });
    await addTrialWaitlistEntry({ firstName: " Alex ", lastName: " Singer ", email: " Alex@Example.com ", location: "Hudson", notes: " Wants to try first " });
    expect(mocks.rpc).toHaveBeenCalledWith("add_trial_waitlist_entry", {
      _first_name: "Alex",
      _last_name: "Singer",
      _email: "Alex@Example.com",
      _location: "Hudson",
      _notes: "Wants to try first",
      _registration_id: null,
    });
  });
});
