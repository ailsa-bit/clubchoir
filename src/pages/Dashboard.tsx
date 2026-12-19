import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAdmin } from "@/hooks/use-admin";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { UsersRound } from "lucide-react";
import { CURRENT_SESSION } from "@/data/currentSession";
import TrialWaitlistPanel from "@/components/TrialWaitlistPanel";
import { ADMIN_LOCATIONS, loadCurrentRegistrations, loadProfileConsents, loadRegistrationCounts, profileConsentFor, isPaid, isRegistered, markRegistrationPaid, removeRegistration, Registration, REMOVAL_REASONS, RemovalReason } from "@/lib/admin-registrations";

const LOCATION_ACCENTS: Record<string, string> = {
  Montreal: "bg-pink",
  Hudson: "bg-orange",
  "Saint-Hubert": "bg-lime",
  "Pointe-Claire": "bg-purple",
};

const BREAKDOWN_HEADINGS = ["Location", "New", "Returning", "Unpaid", "Paid", "Paid — New", "Paid — Returning"];

const Dashboard = () => {
  const { isAdmin, loading: adminLoading } = useAdmin();
  const navigate = useNavigate();
  const cache = useQueryClient();
  const [location, setLocation] = useState("All locations");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Registration | null>(null);
  const [amount, setAmount] = useState("");
  const [removeTarget, setRemoveTarget] = useState<Registration | null>(null);
  const [removalReason, setRemovalReason] = useState<RemovalReason | "">("");
  const [removalDetails, setRemovalDetails] = useState("");
  useEffect(() => { if (!adminLoading && !isAdmin) navigate("/"); }, [adminLoading, isAdmin, navigate]);
  const registrations = useQuery({ queryKey: ["admin-registrations", CURRENT_SESSION], queryFn: loadCurrentRegistrations, enabled: isAdmin });
  const counts = useQuery({ queryKey: ["admin-registration-counts", CURRENT_SESSION], queryFn: loadRegistrationCounts, enabled: isAdmin });
  const consents = useQuery({ queryKey: ["admin-profile-consents"], queryFn: loadProfileConsents, enabled: isAdmin });
  const payment = useMutation({ mutationFn: ({ reg, amount }: { reg: Registration; amount: number | null }) => markRegistrationPaid(reg, amount),
    onSuccess: () => { toast.success("Payment confirmed and confirmation email sent."); setSelected(null); },
    onError: (e: Error) => toast.error(e.message),
    onSettled: () => { cache.invalidateQueries({ queryKey: ["admin-registrations"] }); cache.invalidateQueries({ queryKey: ["admin-registration-counts"] }); },
  });
  const removal = useMutation({
    mutationFn: () => removeRegistration(removeTarget!, removalReason as RemovalReason, removalDetails),
    onSuccess: () => {
      toast.success("Registration removed. Their record remains in Reports; no email was sent.");
      setRemoveTarget(null); setRemovalReason(""); setRemovalDetails("");
    },
    onError: (e: Error) => toast.error(e.message),
    onSettled: () => { cache.invalidateQueries({ queryKey: ["admin-registrations"] }); cache.invalidateQueries({ queryKey: ["admin-registration-counts"] }); cache.invalidateQueries({ queryKey: ["admin-trial-waitlist", CURRENT_SESSION] }); },
  });
  if (adminLoading || !isAdmin) return <p className="p-8">Loading…</p>;
  const error = registrations.error || counts.error || consents.error;
  const activeRegistrations = (registrations.data || []).filter(r => !r.removed_at);
  const rows = activeRegistrations.filter(r => (location === "All locations" || r.location === location) && `${r.first_name} ${r.last_name} ${r.email}`.toLowerCase().includes(search.toLowerCase()));
  return <div className="container mx-auto max-w-6xl px-4 py-8">
    <Helmet><title>Winter/Spring 2027 Registrations | Club Choir Admin</title><meta name="robots" content="noindex" /></Helmet>
    <div className="flex flex-wrap justify-between gap-4 mb-6"><div><h1 className="font-heading font-bold text-3xl">Winter/Spring 2027 registrations</h1><p className="text-muted-foreground mt-2">New and returning include active registrations. Registered (unpaid) and paid are separate payment stages.</p></div><div className="flex gap-2"><Button variant="outline" onClick={() => { registrations.refetch(); counts.refetch(); consents.refetch(); cache.invalidateQueries({ queryKey: ["admin-trial-waitlist", CURRENT_SESSION] }); }}>Refresh</Button><Button asChild variant="outline"><Link to="/reports?report=early-2027">Reports &amp; lists</Link></Button></div></div>
    {error ? <p role="alert">Could not load registrations: {error.message}</p> : registrations.isPending || counts.isPending || consents.isPending ? <p>Loading registrations…</p> : <>
      <section aria-labelledby="registration-breakdown-heading" className="overflow-hidden bg-card border border-border rounded-2xl shadow-sm mb-6">
        <div className="flex items-center gap-3 px-5 py-4 border-b border-border bg-muted/30">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary"><UsersRound className="h-5 w-5" /></span>
          <div>
            <h2 id="registration-breakdown-heading" className="font-heading font-bold text-lg">Registration breakdown</h2>
            <p className="text-xs text-muted-foreground mt-0.5">Active registrations and payment stages by location</p>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-sm">
            <caption className="sr-only">Registration breakdown by location</caption>
            <thead>
              <tr className="border-b border-border bg-muted/50">
                {BREAKDOWN_HEADINGS.map((label, index) => <th key={label} scope="col" className={`px-4 py-3 text-xs font-bold uppercase tracking-wide whitespace-nowrap ${index === 0 ? "text-left" : "text-center"} ${index === 3 ? "bg-orange-light/60" : index >= 4 ? "bg-lime-light/60" : ""}`}>{label}</th>)}
              </tr>
            </thead>
            <tbody>
              {counts.data?.map(c => {
                const isTotal = c.location === "All locations";
                return <tr key={c.location} className={`border-b border-border/70 last:border-0 transition-colors hover:bg-muted/30 ${isTotal ? "font-bold bg-primary/5" : ""}`}>
                  <th scope="row" className="px-5 py-4 text-left whitespace-nowrap">
                    <span className="flex items-center gap-2.5">
                      {LOCATION_ACCENTS[c.location] ? <span aria-hidden="true" className={`h-2.5 w-2.5 rounded-full ${LOCATION_ACCENTS[c.location]}`} /> : <UsersRound aria-hidden="true" className="h-4 w-4 text-primary" />}
                      {c.location}
                    </span>
                  </th>
                  {[c.newMembers, c.returningMembers, c.registered, c.paid, c.paidNew, c.paidReturning].map((value, index) => <td key={BREAKDOWN_HEADINGS[index + 1]} className={`px-4 py-4 text-center font-semibold ${index === 2 ? "bg-orange-light/20" : index >= 3 ? "bg-lime-light/20" : ""}`}>{value}</td>)}
                </tr>;
              })}
            </tbody>
          </table>
        </div>
      </section>
      <TrialWaitlistPanel counts={counts.data || []} />
      <div className="grid sm:grid-cols-2 gap-3 mb-6">
        <div className="rounded-xl border border-border bg-card p-4"><h2 className="font-heading font-semibold">Terms accepted</h2><p>{activeRegistrations.filter(r => profileConsentFor(r.email, consents.data || [])?.terms_accepted_at).length} of {activeRegistrations.length} registrations</p></div>
        <div className="rounded-xl border border-border bg-card p-4"><h2 className="font-heading font-semibold">Email permission</h2><p>{activeRegistrations.filter(r => profileConsentFor(r.email, consents.data || [])?.email_consent_at).length} of {activeRegistrations.length} registrations</p></div>
      </div>
      <h2 className="font-heading font-bold text-xl mb-2">Members, payments &amp; permissions</h2>
      <p className="text-sm text-muted-foreground mb-4">Terms and email permission come from member profiles. “Not recorded” means no profile acceptance is recorded.</p>
      <div className="flex flex-wrap gap-2 mb-4">{["All locations", ...ADMIN_LOCATIONS].map(l => <Button key={l} variant={location === l ? "default" : "outline"} onClick={() => setLocation(l)}>{l}</Button>)}<Input aria-label="Search registrations" placeholder="Search name or email…" value={search} onChange={e => setSearch(e.target.value)} className="sm:w-64" /></div>
      <p className="text-sm mb-3">{rows.length} registrations</p>
      {!rows.length ? <p>No Winter/Spring 2027 registrations match yet.</p> : <div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="text-left border-b border-border">{["Member", "Location", "Member type", "Payment", "Terms accepted", "Email permission", "Action"].map(label => <th key={label} className="p-3">{label}</th>)}</tr></thead><tbody>{rows.map(r => { const consent = profileConsentFor(r.email, consents.data || []); return <tr key={r.id} className="border-b border-border"><td className="p-3">{r.member_id ? <Link className="text-primary underline" to={`/manage-members/${r.member_id}`}>{r.first_name} {r.last_name}</Link> : `${r.first_name} ${r.last_name}`}<div className="text-xs text-muted-foreground">{r.email}</div></td><td className="p-3">{r.location}</td><td className="p-3">{r.is_returning_member ? "Returning" : "New"}</td><td className="p-3">{isPaid(r) ? "Paid" : isRegistered(r) ? "Registered (unpaid)" : r.payment_status}</td><td className="p-3">{consent?.terms_accepted_at ? `Accepted · ${new Date(consent.terms_accepted_at).toLocaleDateString("en-CA")}` : "Not recorded"}</td><td className="p-3">{consent?.email_consent_at ? `Consented · ${new Date(consent.email_consent_at).toLocaleDateString("en-CA")}` : "Not recorded"}</td><td className="p-3"><div className="flex flex-wrap gap-2">{isRegistered(r) && <Button size="sm" disabled={payment.isPending || removal.isPending} onClick={() => { setSelected(r); setAmount(""); }}>Mark paid</Button>}<Button size="sm" variant="outline" disabled={payment.isPending || removal.isPending} onClick={() => { setRemoveTarget(r); setRemovalReason(""); setRemovalDetails(""); }}>Remove</Button></div></td></tr>; })}</tbody></table></div>}
    </>}
    {selected && <section role="dialog" aria-label="Confirm payment" aria-modal="true" className="fixed inset-0 bg-background/95 flex items-center justify-center p-4"><div className="bg-card border border-border rounded-xl p-6 max-w-md w-full"><h2 className="font-heading font-bold text-xl mb-3">Confirm payment for {selected.first_name} {selected.last_name}</h2><p className="text-sm mb-4">Only confirm after receiving payment. This marks this registration paid and sends the existing payment-confirmation email.</p><label htmlFor="payment-amount">Amount received (CAD, optional)</label><Input id="payment-amount" type="number" min="0" step="0.01" value={amount} onChange={e => setAmount(e.target.value)} /><div className="flex gap-2 mt-4"><Button variant="outline" disabled={payment.isPending} onClick={() => setSelected(null)}>Cancel</Button><Button disabled={payment.isPending || (amount !== "" && (!Number.isFinite(Number(amount)) || Number(amount) < 0))} onClick={() => payment.mutate({ reg: selected, amount: amount === "" ? null : Number(amount) })}>{payment.isPending ? "Confirming…" : "Confirm paid & send email"}</Button></div></div></section>}
    <Dialog open={!!removeTarget} onOpenChange={open => { if (!open && !removal.isPending) { setRemoveTarget(null); setRemovalReason(""); setRemovalDetails(""); } }}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Remove {removeTarget?.first_name} {removeTarget?.last_name}?</DialogTitle>
          <DialogDescription>This takes them out of the active registration list and payment emails. Their registration remains in Reports as withdrawn. No email will be sent.</DialogDescription>
        </DialogHeader>
        {isPaid(removeTarget || {} as Registration) && <p role="alert" className="text-sm text-destructive">This paid registration will be withdrawn and their current-session access will end. This does not issue a refund.</p>}
        <div className="space-y-2">
          <Label htmlFor="removal-reason">Reason</Label>
          <Select value={removalReason} onValueChange={value => setRemovalReason(value as RemovalReason)}>
            <SelectTrigger id="removal-reason" aria-label="Removal reason"><SelectValue placeholder="Choose a reason" /></SelectTrigger>
            <SelectContent>{REMOVAL_REASONS.map(reason => <SelectItem key={reason.value} value={reason.value}>{reason.label}</SelectItem>)}</SelectContent>
          </Select>
          {removalReason && <p className="text-sm text-muted-foreground">{REMOVAL_REASONS.find(reason => reason.value === removalReason)?.description}</p>}
        </div>
        <div className="space-y-2">
          <Label htmlFor="removal-details">Details (optional)</Label>
          <Textarea id="removal-details" value={removalDetails} onChange={event => setRemovalDetails(event.target.value)} maxLength={2000} rows={3} placeholder="Add any useful context for your records" />
        </div>
        <DialogFooter>
          <Button variant="outline" disabled={removal.isPending} onClick={() => { setRemoveTarget(null); setRemovalReason(""); setRemovalDetails(""); }}>Cancel</Button>
          <Button variant="destructive" disabled={!removalReason || removal.isPending} onClick={() => removal.mutate()}>{removal.isPending ? "Removing…" : "Remove registration"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>;
};
export default Dashboard;
