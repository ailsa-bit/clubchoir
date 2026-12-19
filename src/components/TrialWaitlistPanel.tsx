import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Trash2, Users } from "lucide-react";
import { toast } from "sonner";
import { ADMIN_LOCATIONS } from "@/lib/admin-registrations";
import {
  addTrialWaitlistEntry,
  LOCATION_GOALS,
  loadTrialWaitlist,
  paidTowardGoal,
  removeTrialWaitlistEntry,
  roomBeforeGoal,
  TrialWaitlistEntry,
  waitlistForLocation,
} from "@/lib/trial-waitlist";
import { CURRENT_SESSION, SessionLocation } from "@/data/currentSession";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";

type LocationCount = { location: string; paid: number };

const LOCATION_STYLES: Record<SessionLocation, { card: string; badge: string }> = {
  Montreal: { card: "border-pink/40 bg-pink-light/30", badge: "bg-pink text-pink-foreground" },
  Hudson: { card: "border-orange/40 bg-orange-light/30", badge: "bg-orange text-orange-foreground" },
  "Saint-Hubert": { card: "border-lime/40 bg-lime-light/30", badge: "bg-lime text-lime-foreground" },
  "Pointe-Claire": { card: "border-purple/40 bg-purple-light/30", badge: "bg-purple text-purple-foreground" },
};

const emptyForm = { firstName: "", lastName: "", email: "", notes: "" };

const TrialWaitlistPanel = ({ counts }: { counts: LocationCount[] }) => {
  const cache = useQueryClient();
  const [addLocation, setAddLocation] = useState<SessionLocation | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [removeTarget, setRemoveTarget] = useState<TrialWaitlistEntry | null>(null);
  const waitlist = useQuery({
    queryKey: ["admin-trial-waitlist", CURRENT_SESSION],
    queryFn: loadTrialWaitlist,
  });

  const closeAdd = () => {
    setAddLocation(null);
    setForm(emptyForm);
  };

  const add = useMutation({
    mutationFn: () => addTrialWaitlistEntry({ ...form, location: addLocation! }),
    onSuccess: () => {
      toast.success(`${form.firstName.trim()} ${form.lastName.trim()} added to the ${addLocation} trial waitlist. No email was sent.`);
      closeAdd();
    },
    onError: (error: Error) => toast.error(error.message),
    onSettled: () => cache.invalidateQueries({ queryKey: ["admin-trial-waitlist", CURRENT_SESSION] }),
  });

  const remove = useMutation({
    mutationFn: () => removeTrialWaitlistEntry(removeTarget!.id),
    onSuccess: () => {
      toast.success(`${removeTarget?.first_name} ${removeTarget?.last_name} removed from the waitlist. No email was sent.`);
      setRemoveTarget(null);
    },
    onError: (error: Error) => toast.error(error.message),
    onSettled: () => cache.invalidateQueries({ queryKey: ["admin-trial-waitlist", CURRENT_SESSION] }),
  });

  const openAdd = (location: SessionLocation) => {
    setForm(emptyForm);
    setAddLocation(location);
  };

  return (
    <section aria-labelledby="trial-waitlist-heading" className="mb-6">
      <div className="mb-4">
        <h2 id="trial-waitlist-heading" className="font-heading font-bold text-xl">Location goals &amp; trial waitlist</h2>
        <p className="text-sm text-muted-foreground mt-1">Paid members are compared with each desired choir size; unpaid registrations do not count toward these goals. If a location is below its goal, offer trial-night places from the top of its list. Changes here never send an email.</p>
      </div>
      {waitlist.error && <p role="alert" className="mb-4 text-sm text-destructive">Could not load the trial waitlist: {waitlist.error.message}</p>}
      <div className="grid md:grid-cols-2 gap-4">
        {ADMIN_LOCATIONS.map(location => {
          const choirLocation = location as SessionLocation;
          const count = counts.find(item => item.location === location);
          const paid = paidTowardGoal(count);
          const goal = LOCATION_GOALS[choirLocation];
          const remaining = roomBeforeGoal(paid, goal);
          const entries = waitlistForLocation(waitlist.data || [], choirLocation);
          const styles = LOCATION_STYLES[choirLocation];
          return (
            <article key={location} className={`rounded-xl border p-4 ${styles.card}`}>
              <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
                <div>
                  <h3 className="font-heading font-bold text-lg">{location}</h3>
                  <p className="text-sm mt-1"><strong>{paid}</strong> paid member{paid === 1 ? "" : "s"} <span className="text-muted-foreground">/ {goal} goal</span></p>
                </div>
                <Button size="sm" variant="outline" className="bg-card" onClick={() => openAdd(choirLocation)}>
                  <Plus className="h-4 w-4 mr-1" /> Add person
                </Button>
              </div>
              <Progress value={Math.min(100, paid / goal * 100)} aria-label={`${location} paid member goal progress`} className="h-2.5 bg-card" />
              <div className="flex flex-wrap justify-between gap-2 mt-2 text-sm">
                <span>{remaining > 0 ? `Room for ${remaining} more paid members before the goal` : "Paid member goal reached"}</span>
                <span className="font-semibold">{entries.length} waiting</span>
              </div>
              <div className="mt-4 border-t border-border/70 pt-3">
                <h4 className="flex items-center gap-2 text-sm font-semibold mb-2"><Users className="h-4 w-4" /> First-come trial order</h4>
                {waitlist.isPending ? <p className="text-sm text-muted-foreground">Loading waitlist…</p> : entries.length === 0 ? <p className="text-sm text-muted-foreground">No one is waiting for {location} yet.</p> : (
                  <ol className="space-y-2">
                    {entries.map((entry, index) => (
                      <li key={entry.id} className="flex items-start gap-3 rounded-lg bg-card border border-border/70 p-3">
                        <span aria-label={`Waitlist position ${index + 1}`} className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${styles.badge}`}>{index + 1}</span>
                        <div className="min-w-0 flex-1">
                          <p className="font-semibold break-words">{entry.first_name} {entry.last_name}</p>
                          <p className="text-xs text-muted-foreground break-all">{entry.email}</p>
                          <p className="text-xs text-muted-foreground mt-1">{entry.source === "registration" ? "From a registration" : "Added manually"} · {new Date(entry.created_at).toLocaleDateString("en-CA")}</p>
                          {entry.notes && <p className="text-xs mt-2 whitespace-pre-wrap">{entry.notes}</p>}
                        </div>
                        <Button size="sm" variant="ghost" className="shrink-0 px-2" aria-label={`Remove ${entry.first_name} ${entry.last_name} from ${location} waitlist`} onClick={() => setRemoveTarget(entry)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </li>
                    ))}
                  </ol>
                )}
              </div>
            </article>
          );
        })}
      </div>

      <Dialog open={!!addLocation} onOpenChange={open => { if (!open && !add.isPending) closeAdd(); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add to the {addLocation} trial waitlist</DialogTitle>
            <DialogDescription>They will take the next available place in this location’s first-come order. No email will be sent and no trial will be booked automatically.</DialogDescription>
          </DialogHeader>
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2"><Label htmlFor="waitlist-first-name">First name</Label><Input id="waitlist-first-name" autoComplete="given-name" maxLength={100} value={form.firstName} onChange={event => setForm(current => ({ ...current, firstName: event.target.value }))} /></div>
            <div className="space-y-2"><Label htmlFor="waitlist-last-name">Last name</Label><Input id="waitlist-last-name" autoComplete="family-name" maxLength={100} value={form.lastName} onChange={event => setForm(current => ({ ...current, lastName: event.target.value }))} /></div>
          </div>
          <div className="space-y-2"><Label htmlFor="waitlist-email">Email</Label><Input id="waitlist-email" type="email" autoComplete="email" maxLength={254} value={form.email} onChange={event => setForm(current => ({ ...current, email: event.target.value }))} /></div>
          <div className="space-y-2"><Label htmlFor="waitlist-notes">Notes (optional)</Label><Textarea id="waitlist-notes" rows={3} maxLength={2000} value={form.notes} onChange={event => setForm(current => ({ ...current, notes: event.target.value }))} placeholder="Add any useful context for your records" /></div>
          <DialogFooter>
            <Button variant="outline" disabled={add.isPending} onClick={closeAdd}>Cancel</Button>
            <Button disabled={add.isPending || !form.firstName.trim() || !form.lastName.trim() || !form.email.trim()} onClick={() => add.mutate()}>{add.isPending ? "Adding…" : "Add to waitlist"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!removeTarget} onOpenChange={open => { if (!open && !remove.isPending) setRemoveTarget(null); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Remove {removeTarget?.first_name} {removeTarget?.last_name}?</DialogTitle>
            <DialogDescription>This takes them out of the {removeTarget?.location} trial queue. Their registration or prospect records are not changed, and no email will be sent.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" disabled={remove.isPending} onClick={() => setRemoveTarget(null)}>Cancel</Button>
            <Button variant="destructive" disabled={remove.isPending} onClick={() => remove.mutate()}>{remove.isPending ? "Removing…" : "Remove from waitlist"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  );
};

export default TrialWaitlistPanel;
