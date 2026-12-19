import { supabase } from "@/integrations/supabase/client";
import { CURRENT_SESSION } from "@/data/currentSession";

export const ADMIN_LOCATIONS = ["Montreal", "Hudson", "Saint-Hubert", "Pointe-Claire"];
export interface Registration {
  id: string; member_id: string | null; first_name: string; last_name: string;
  email: string; location: string; session_label: string; is_returning_member: boolean;
  payment_status: string; amount_paid: number | null; created_at: string;
  removal_reason: string | null; removal_details: string | null; removed_at: string | null;
}
export interface ProfileConsent { email: string; terms_accepted_at: string | null; email_consent_at: string | null }
export const emailKey = (email: string) => email.trim().toLowerCase();
export const isPaid = (r: Pick<Registration, "payment_status">) => r.payment_status === "paid";
export const isRegistered = (r: Pick<Registration, "payment_status">) => !["paid", "withdrawn", "refunded"].includes(r.payment_status);
export type RemovalReason = "not_interested" | "fall_2027" | "session_opt_out" | "trial_waitlist" | "other";
export const REMOVAL_REASONS: { value: RemovalReason; label: string; description: string }[] = [
  { value: "not_interested", label: "Not interested — remove from email list", description: "They will be removed from all future email lists and marked unsubscribed." },
  { value: "fall_2027", label: "Cannot attend this session — interested in Fall 2027", description: "They will stay on the email list and be kept as a prospect interested in Fall 2027." },
  { value: "session_opt_out", label: "Remove from email list this session — keep as prospect", description: "They will not receive Winter/Spring 2027 registration emails, but will remain a prospect for future sessions." },
  { value: "trial_waitlist", label: "Add to waitlist for a trial (if there is room in the group)", description: "They will join their location’s first-come trial waitlist so you can contact them if space is available." },
  { value: "other", label: "Other", description: "The registration will be withdrawn without changing their email or prospect settings." },
];
export const registrationStatusLabel = (r: Pick<Registration, "payment_status" | "removal_reason" | "removed_at">) => {
  if (r.removed_at) return `Removed — ${REMOVAL_REASONS.find(reason => reason.value === r.removal_reason)?.label || "Other"}`;
  if (r.payment_status === "paid") return "Paid";
  if (r.payment_status === "free") return "Free";
  if (r.payment_status === "withdrawn") return "Withdrawn";
  if (r.payment_status === "refunded") return "Refunded";
  return "Unpaid";
};
export const profileConsentFor = (email: string, profiles: ProfileConsent[]) => profiles.find(p => emailKey(p.email) === emailKey(email));

export async function loadCurrentRegistrations(): Promise<Registration[]> {
  const rows: Registration[] = [];
  for (;;) {
    const { data, error } = await supabase.from("session_registrations")
      .select("id,member_id,first_name,last_name,email,location,session_label,is_returning_member,payment_status,amount_paid,created_at,removal_reason,removal_details,removed_at")
      .eq("session_label", CURRENT_SESSION).order("id").range(rows.length, rows.length + 499);
    if (error) throw error;
    if (!data?.length) return rows;
    rows.push(...data);
  }
}
export async function loadProfileConsents(): Promise<ProfileConsent[]> {
  const { data, error } = await supabase.rpc("admin_terms_report");
  if (error) throw error;
  return data || [];
}
export async function loadRegistrationCounts() {
  return Promise.all(["All locations", ...ADMIN_LOCATIONS].map(async location => {
    const count = async (kind: "new" | "returning" | "paid" | "paidNew" | "paidReturning" | "registered") => {
      let q = supabase.from("session_registrations").select("id", { count: "exact", head: true }).eq("session_label", CURRENT_SESSION).is("removed_at", null);
      if (location !== "All locations") q = q.eq("location", location);
      if (kind === "new" || kind === "returning") q = q.eq("is_returning_member", kind === "returning");
      if (kind === "paidNew" || kind === "paidReturning") q = q.eq("is_returning_member", kind === "paidReturning");
      if (kind === "paid" || kind === "paidNew" || kind === "paidReturning") q = q.eq("payment_status", "paid");
      if (kind === "registered") q = q.not("payment_status", "in", "(paid,withdrawn,refunded)");
      const { count, error } = await q;
      if (error) throw error;
      return count || 0;
    };
    const [newMembers, returningMembers, paid, registered, paidNew, paidReturning] = await Promise.all([count("new"), count("returning"), count("paid"), count("registered"), count("paidNew"), count("paidReturning")]);
    return { location, newMembers, returningMembers, paid, registered, paidNew, paidReturning };
  }));
}

/** Shared by the dashboard and member profile; updates only the chosen registration. */
export async function markRegistrationPaid(reg: Registration, amount: number | null) {
  if (isPaid(reg)) return;
  const { data, error } = await supabase.from("session_registrations")
    .update({ payment_status: "paid", amount_paid: amount }).eq("id", reg.id)
    .eq("session_label", CURRENT_SESSION).neq("payment_status", "paid").select("id");
  if (error) throw error;
  if (!data?.length) return;
  const { error: activationError } = await supabase.rpc("activate_member_for_paid_registration", { _email: reg.email, _active_until: "2027-05-20" });
  const { data: email, error: emailError } = await supabase.functions.invoke("notify-payment-confirmed", {
    body: { email: reg.email, first_name: reg.first_name, location: reg.location, amount, session_label: CURRENT_SESSION },
  });
  if (emailError || !email?.success) throw new Error("Payment saved, but the confirmation email could not be sent. Check the member profile before retrying.");
  if (activationError) throw new Error("Payment saved and email sent, but member access could not be updated.");
}

export async function removeRegistration(reg: Registration, reason: RemovalReason, details: string) {
  const { error } = await supabase.rpc("remove_session_registration", {
    _registration_id: reg.id,
    _reason: reason,
    _details: details.trim() || null,
  });
  if (error) throw error;
}

type MemberRef = { id: string; email: string | null; first_name: string; last_name: string };
/** A member's registrations: linked by member id, else by same email and name. */
export const registrationsForMember = (member: MemberRef, regs: Registration[]) => {
  const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();
  return regs.filter(r => r.member_id === member.id || (!r.member_id && !!member.email && same(r.email, member.email) && same(r.first_name, member.first_name) && same(r.last_name, member.last_name)));
};
/** Used when a member record is switched to Paid, so the current registration follows. */
export async function markMemberRegistrationsPaid(member: MemberRef) {
  for (const reg of registrationsForMember(member, await loadCurrentRegistrations())) await markRegistrationPaid(reg, reg.amount_paid);
}
