import { describe, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({ from: vi.fn(), rpc: vi.fn(), invoke: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { from: mocks.from, rpc: mocks.rpc, functions: { invoke: mocks.invoke } } }));
import { isPaid, isRegistered, profileConsentFor, markRegistrationPaid, registrationsForMember, loadRegistrationCounts, Registration, removeRegistration, registrationStatusLabel } from "@/lib/admin-registrations";
describe("registration dashboard rules", () => {
  it("splits paid counts using the same new/returning flag, per location and overall", async () => {
    const rows = [
      { location: "Montreal", session_label: "winter-spring-2027", is_returning_member: false, payment_status: "paid" },
      { location: "Montreal", session_label: "winter-spring-2027", is_returning_member: true, payment_status: "paid" },
      { location: "Hudson", session_label: "winter-spring-2027", is_returning_member: true, payment_status: "paid" },
      { location: "Montreal", session_label: "winter-spring-2027", is_returning_member: false, payment_status: "unpaid" },
      { location: "Montreal", session_label: "winter-spring-2027", is_returning_member: true, payment_status: "free" },
      { location: "Montreal", session_label: "fall-2026", is_returning_member: false, payment_status: "paid" },
      { location: "Montreal", session_label: "winter-spring-2027", is_returning_member: false, payment_status: "withdrawn", removed_at: "2026-12-19" },
    ];
    mocks.from.mockImplementation(() => {
      let matches = [...rows];
      const chain = {
        select: vi.fn(() => chain),
        eq: vi.fn((key: string, value: unknown) => { matches = matches.filter(r => r[key as keyof typeof r] === value); return chain; }),
        not: vi.fn(() => { matches = matches.filter(r => !["paid", "withdrawn", "refunded"].includes(r.payment_status)); return chain; }),
        is: vi.fn((key: string, value: unknown) => { if (key === "removed_at" && value === null) matches = matches.filter(r => !("removed_at" in r) || r.removed_at === null); return chain; }),
        then: (resolve: (value: unknown) => unknown) => Promise.resolve({ count: matches.length, error: null }).then(resolve),
      };
      return chain;
    });
    const counts = await loadRegistrationCounts();
    expect(counts.find(c => c.location === "All locations")).toMatchObject({ newMembers: 2, returningMembers: 3, paid: 3, paidNew: 1, paidReturning: 2, registered: 2 });
    expect(counts.find(c => c.location === "Montreal")).toMatchObject({ newMembers: 2, returningMembers: 2, paid: 2, paidNew: 1, paidReturning: 1, registered: 2 });
    expect(counts.find(c => c.location === "Hudson")).toMatchObject({ paid: 1, paidNew: 0, paidReturning: 1 });
    expect(counts.find(c => c.location === "Pointe-Claire")).toMatchObject({ paid: 0, paidNew: 0, paidReturning: 0 });
  });
  it("records the selected removal reason through the administrator action", async () => {
    mocks.rpc.mockResolvedValue({ error: null });
    await removeRegistration({ id: "registration-remove" } as Registration, "fall_2027", "Cannot attend until autumn");
    expect(mocks.rpc).toHaveBeenCalledWith("remove_session_registration", { _registration_id: "registration-remove", _reason: "fall_2027", _details: "Cannot attend until autumn" });
    expect(registrationStatusLabel({ payment_status: "withdrawn", removal_reason: "fall_2027", removed_at: "2026-12-19" } as Registration)).toBe("Removed — Cannot attend this session — interested in Fall 2027");
    expect(registrationStatusLabel({ payment_status: "paid", removal_reason: null, removed_at: null } as Registration)).toBe("Paid");
  });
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
  it("marks only the selected current registration paid and invokes the existing confirmation email", async () => {
    const chain = { update: vi.fn(), eq: vi.fn(), neq: vi.fn(), select: vi.fn() };
    chain.update.mockReturnValue(chain); chain.eq.mockReturnValue(chain); chain.neq.mockReturnValue(chain);
    chain.select.mockResolvedValue({ data: [{ id: "registration-1" }], error: null });
    mocks.from.mockReturnValue(chain);
    mocks.rpc.mockResolvedValue({ error: null });
    mocks.invoke.mockResolvedValue({ data: { success: true }, error: null });
    const reg = { id: "registration-1", email: "singer@example.com", first_name: "Singer", location: "Hudson", payment_status: "unpaid" } as Registration;
    await markRegistrationPaid(reg, 280);
    expect(mocks.from).toHaveBeenCalledWith("session_registrations");
    expect(chain.update).toHaveBeenCalledWith({ payment_status: "paid", amount_paid: 280 });
    expect(chain.eq).toHaveBeenCalledWith("id", "registration-1");
    expect(chain.eq).toHaveBeenCalledWith("session_label", "winter-spring-2027");
    expect(mocks.rpc).toHaveBeenCalledWith("activate_member_for_paid_registration", { _email: "singer@example.com", _active_until: "2027-05-20" });
    expect(mocks.invoke).toHaveBeenCalledWith("notify-payment-confirmed", { body: { email: "singer@example.com", first_name: "Singer", location: "Hudson", amount: 280, session_label: "winter-spring-2027" } });
  });
  it("still sends payment instructions when no account exists yet", async () => {
    const chain = { update: vi.fn(), eq: vi.fn(), neq: vi.fn(), select: vi.fn() };
    chain.update.mockReturnValue(chain); chain.eq.mockReturnValue(chain); chain.neq.mockReturnValue(chain);
    chain.select.mockResolvedValue({ data: [{ id: "registration-2" }], error: null });
    mocks.from.mockReturnValue(chain);
    mocks.rpc.mockResolvedValue({ data: [{ matched_user_id: null, activated: false }], error: null });
    mocks.invoke.mockResolvedValue({ data: { success: true }, error: null });
    await markRegistrationPaid({ id: "registration-2", email: "new@example.com", first_name: "New", location: "Montreal", payment_status: "unpaid" } as Registration, 280);
    expect(mocks.invoke).toHaveBeenCalledWith("notify-payment-confirmed", { body: { email: "new@example.com", first_name: "New", location: "Montreal", amount: 280, session_label: "winter-spring-2027" } });
  });
  it("does not send another confirmation when already paid", async () => {
    mocks.invoke.mockClear(); mocks.from.mockClear();
    await markRegistrationPaid({ payment_status: "paid" } as Registration, null);
    expect(mocks.from).not.toHaveBeenCalled();
    expect(mocks.invoke).not.toHaveBeenCalled();
  });
  it("connects a member to their linked registration, or to an unlinked one with the same email and name", () => {
    const member = { id: "m1", email: "Singer@Example.com", first_name: "Sam", last_name: "Singer" };
    const regs = [
      { id: "linked", member_id: "m1", email: "other@example.com", first_name: "S", last_name: "S" },
      { id: "unlinked", member_id: null, email: "singer@example.com", first_name: "sam", last_name: "singer" },
      { id: "relative", member_id: null, email: "singer@example.com", first_name: "Alex", last_name: "Singer" },
      { id: "someone-else", member_id: "m2", email: "singer@example.com", first_name: "Sam", last_name: "Singer" },
    ] as Registration[];
    expect(registrationsForMember(member, regs).map(r => r.id)).toEqual(["linked", "unlinked"]);
  });
});
