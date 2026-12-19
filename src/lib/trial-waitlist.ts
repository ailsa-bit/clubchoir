import { supabase } from "@/integrations/supabase/client";
import { CURRENT_SESSION, SessionLocation } from "@/data/currentSession";

export const LOCATION_GOALS: Record<SessionLocation, number> = {
  Montreal: 100,
  Hudson: 50,
  "Saint-Hubert": 50,
  "Pointe-Claire": 100,
};

export interface TrialWaitlistEntry {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  location: SessionLocation;
  source: "manual" | "registration";
  notes: string;
  created_at: string;
}

export interface NewTrialWaitlistEntry {
  firstName: string;
  lastName: string;
  email: string;
  location: SessionLocation;
  notes: string;
}

export const paidTowardGoal = (count?: { paid: number }) => count?.paid ?? 0;
export const roomBeforeGoal = (paidMembers: number, goal: number) => Math.max(0, goal - paidMembers);

export const waitlistForLocation = (entries: TrialWaitlistEntry[], location: SessionLocation) =>
  entries
    .filter(entry => entry.location === location)
    .sort((a, b) => a.created_at.localeCompare(b.created_at) || a.id.localeCompare(b.id));

export async function loadTrialWaitlist(): Promise<TrialWaitlistEntry[]> {
  const { data, error } = await supabase.from("trial_waitlist_entries")
    .select("id,first_name,last_name,email,location,source,notes,created_at")
    .eq("session_label", CURRENT_SESSION)
    .is("removed_at", null)
    .order("created_at")
    .order("id");
  if (error) throw error;
  return (data || []) as TrialWaitlistEntry[];
}

export async function addTrialWaitlistEntry(entry: NewTrialWaitlistEntry) {
  const { data, error } = await supabase.rpc("add_trial_waitlist_entry", {
    _first_name: entry.firstName.trim(),
    _last_name: entry.lastName.trim(),
    _email: entry.email.trim(),
    _location: entry.location,
    _notes: entry.notes.trim() || null,
    _registration_id: null,
  });
  if (error) throw error;
  return data;
}

export async function removeTrialWaitlistEntry(entryId: string) {
  const { error } = await supabase.rpc("remove_trial_waitlist_entry", { _entry_id: entryId });
  if (error) throw error;
}
