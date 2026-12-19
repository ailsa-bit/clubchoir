import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAdmin } from "@/hooks/use-admin";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { CURRENT_SESSION } from "@/data/currentSession";
import { ADMIN_LOCATIONS, loadCurrentRegistrations, loadProfileConsents, loadRegistrationCounts, profileConsentFor, isPaid, isRegistered, markRegistrationPaid, Registration } from "@/lib/admin-registrations";

const Dashboard = () => {
  const { isAdmin, loading: adminLoading } = useAdmin();
  const navigate = useNavigate();
  const cache = useQueryClient();
  const [location, setLocation] = useState("All locations");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Registration | null>(null);
  const [amount, setAmount] = useState("");
  useEffect(() => { if (!adminLoading && !isAdmin) navigate("/"); }, [adminLoading, isAdmin, navigate]);
  const registrations = useQuery({ queryKey: ["admin-registrations", CURRENT_SESSION], queryFn: loadCurrentRegistrations, enabled: isAdmin });
  const counts = useQuery({ queryKey: ["admin-registration-counts", CURRENT_SESSION], queryFn: loadRegistrationCounts, enabled: isAdmin });
  const consents = useQuery({ queryKey: ["admin-profile-consents"], queryFn: loadProfileConsents, enabled: isAdmin });
  const payment = useMutation({ mutationFn: ({ reg, amount }: { reg: Registration; amount: number | null }) => markRegistrationPaid(reg, amount),
    onSuccess: () => { toast.success("Payment confirmed and confirmation email sent."); setSelected(null); },
    onError: (e: Error) => toast.error(e.message),
    onSettled: () => { cache.invalidateQueries({ queryKey: ["admin-registrations"] }); cache.invalidateQueries({ queryKey: ["admin-registration-counts"] }); },
  });
  if (adminLoading || !isAdmin) return <p className="p-8">Loading…</p>;
  const error = registrations.error || counts.error || consents.error;
  const rows = (registrations.data || []).filter(r => (location === "All locations" || r.location === location) && `${r.first_name} ${r.last_name} ${r.email}`.toLowerCase().includes(search.toLowerCase()));
  return <div className="container mx-auto max-w-6xl px-4 py-8">
    <Helmet><title>Winter/Spring 2027 Registrations | Club Choir Admin</title><meta name="robots" content="noindex" /></Helmet>
    <div className="flex flex-wrap justify-between gap-4 mb-6"><div><h1 className="font-heading font-bold text-3xl">Winter/Spring 2027 registrations</h1><p className="text-muted-foreground mt-2">New and returning include all registrations. Registered (unpaid) and paid are separate payment stages.</p></div><div className="flex gap-2"><Button variant="outline" onClick={() => { registrations.refetch(); counts.refetch(); consents.refetch(); }}>Refresh</Button><Button asChild variant="outline"><Link to="/reports?report=early-2027">Reports &amp; lists</Link></Button></div></div>
    {error ? <p role="alert">Could not load registrations: {error.message}</p> : registrations.isPending || counts.isPending || consents.isPending ? <p>Loading registrations…</p> : <>
      <div className="overflow-x-auto bg-card border border-border rounded-xl mb-6"><table className="w-full text-sm"><caption className="text-left p-4 font-heading font-bold text-lg">Registration breakdown by location</caption><thead><tr className="text-left border-b border-border">{["Location", "New members", "Returning members", "Registered (unpaid)", "Paid", "Paid — New members", "Paid — Returning members"].map(label => <th key={label} className="p-3">{label}</th>)}</tr></thead><tbody>{counts.data?.map(c => <tr key={c.location} className={`border-b border-border ${c.location === "All locations" ? "font-bold bg-muted" : ""}`}><th className="p-3 text-left">{c.location}</th><td className="p-3">{c.newMembers}</td><td className="p-3">{c.returningMembers}</td><td className="p-3">{c.registered}</td><td className="p-3">{c.paid}</td><td className="p-3">{c.paidNew}</td><td className="p-3">{c.paidReturning}</td></tr>)}</tbody></table></div>
      <div className="grid sm:grid-cols-2 gap-3 mb-6">
        <div className="rounded-xl border border-border bg-card p-4"><h2 className="font-heading font-semibold">Terms accepted</h2><p>{(registrations.data || []).filter(r => profileConsentFor(r.email, consents.data || [])?.terms_accepted_at).length} of {registrations.data?.length || 0} registrations</p></div>
        <div className="rounded-xl border border-border bg-card p-4"><h2 className="font-heading font-semibold">Email permission</h2><p>{(registrations.data || []).filter(r => profileConsentFor(r.email, consents.data || [])?.email_consent_at).length} of {registrations.data?.length || 0} registrations</p></div>
      </div>
      <h2 className="font-heading font-bold text-xl mb-2">Members, payments &amp; permissions</h2>
      <p className="text-sm text-muted-foreground mb-4">Terms and email permission come from member profiles. “Not recorded” means no profile acceptance is recorded.</p>
      <div className="flex flex-wrap gap-2 mb-4">{["All locations", ...ADMIN_LOCATIONS].map(l => <Button key={l} variant={location === l ? "default" : "outline"} onClick={() => setLocation(l)}>{l}</Button>)}<Input aria-label="Search registrations" placeholder="Search name or email…" value={search} onChange={e => setSearch(e.target.value)} className="sm:w-64" /></div>
      <p className="text-sm mb-3">{rows.length} registrations</p>
      {!rows.length ? <p>No Winter/Spring 2027 registrations match yet.</p> : <div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="text-left border-b border-border">{["Member", "Location", "Member type", "Payment", "Terms accepted", "Email permission", "Action"].map(label => <th key={label} className="p-3">{label}</th>)}</tr></thead><tbody>{rows.map(r => { const consent = profileConsentFor(r.email, consents.data || []); return <tr key={r.id} className="border-b border-border"><td className="p-3">{r.member_id ? <Link className="text-primary underline" to={`/manage-members/${r.member_id}`}>{r.first_name} {r.last_name}</Link> : `${r.first_name} ${r.last_name}`}<div className="text-xs text-muted-foreground">{r.email}</div></td><td className="p-3">{r.location}</td><td className="p-3">{r.is_returning_member ? "Returning" : "New"}</td><td className="p-3">{isPaid(r) ? "Paid" : isRegistered(r) ? "Registered (unpaid)" : r.payment_status}</td><td className="p-3">{consent?.terms_accepted_at ? `Accepted · ${new Date(consent.terms_accepted_at).toLocaleDateString("en-CA")}` : "Not recorded"}</td><td className="p-3">{consent?.email_consent_at ? `Consented · ${new Date(consent.email_consent_at).toLocaleDateString("en-CA")}` : "Not recorded"}</td><td className="p-3">{isRegistered(r) && <Button size="sm" disabled={payment.isPending} onClick={() => { setSelected(r); setAmount(""); }}>Mark paid</Button>}</td></tr>; })}</tbody></table></div>}
    </>}
    {selected && <section role="dialog" aria-label="Confirm payment" aria-modal="true" className="fixed inset-0 bg-background/95 flex items-center justify-center p-4"><div className="bg-card border border-border rounded-xl p-6 max-w-md w-full"><h2 className="font-heading font-bold text-xl mb-3">Confirm payment for {selected.first_name} {selected.last_name}</h2><p className="text-sm mb-4">Only confirm after receiving payment. This marks this registration paid and sends the existing payment-confirmation email.</p><label htmlFor="payment-amount">Amount received (CAD, optional)</label><Input id="payment-amount" type="number" min="0" step="0.01" value={amount} onChange={e => setAmount(e.target.value)} /><div className="flex gap-2 mt-4"><Button variant="outline" disabled={payment.isPending} onClick={() => setSelected(null)}>Cancel</Button><Button disabled={payment.isPending || (amount !== "" && (!Number.isFinite(Number(amount)) || Number(amount) < 0))} onClick={() => payment.mutate({ reg: selected, amount: amount === "" ? null : Number(amount) })}>{payment.isPending ? "Confirming…" : "Confirm paid & send email"}</Button></div></div></section>}
  </div>;
};
export default Dashboard;
