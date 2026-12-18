import { describe, expect, it, vi } from "vitest";
vi.mock("@/integrations/supabase/client", () => ({ supabase: {} }));
import { isPaid, isRegistered, profileConsentFor } from "@/lib/admin-registrations";
describe("registration dashboard rules", () => {
  it("moves paid members out of registered-unpaid", () => {
    expect(isRegistered({ payment_status: "unpaid" })).toBe(true);
    expect(isPaid({ payment_status: "unpaid" })).toBe(false);
    expect(isRegistered({ payment_status: "paid" })).toBe(false);
    expect(isPaid({ payment_status: "paid" })).toBe(true);
  });
  it("does not count withdrawn or refunded registrations as awaiting payment", () => {
    expect(isRegistered({ payment_status: "withdrawn" })).toBe(false);
    expect(isRegistered({ payment_status: "refunded" })).toBe(false);
  });
  it("uses profile consent, matches email case and keeps missing consent unrecorded", () => {
    const profiles = [{ email: "Singer@Example.com", terms_accepted_at: "2026-12-18", email_consent_at: null }];
    expect(profileConsentFor("singer@example.com", profiles)?.terms_accepted_at).toBe("2026-12-18");
    expect(profileConsentFor("singer@example.com", profiles)?.email_consent_at).toBeNull();
    expect(profileConsentFor("missing@example.com", profiles)).toBeUndefined();
  });
});
