import { describe, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({ from: vi.fn(), rpc: vi.fn(), invoke: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { from: mocks.from, rpc: mocks.rpc, functions: { invoke: mocks.invoke } } }));
import { isPaid, isRegistered, profileConsentFor, markRegistrationPaid, registrationsForMember, Registration } from "@/lib/admin-registrations";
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
