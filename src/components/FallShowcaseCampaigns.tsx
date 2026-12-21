import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Eye, Film, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { SHOWCASE_LOCATIONS, SHOWCASE_PLAYLISTS, loadShowcaseAudiences, renderShowcaseCampaign, type ShowcaseLocation } from '@/lib/fall-showcase-campaign';

export default function FallShowcaseCampaigns() {
  const [preview, setPreview] = useState<ShowcaseLocation | null>(null);
  const { data, isPending, error, refetch } = useQuery({ queryKey: ['fall-showcase-draft-audiences'], queryFn: loadShowcaseAudiences });
  const message = preview ? renderShowcaseCampaign(preview) : null;
  return <section aria-label="Fall 2026 showcase video campaigns" className="mb-10 space-y-4">
    <div className="rounded-2xl border border-primary/20 bg-primary/5 p-6">
      <Film className="h-7 w-7 text-primary mb-2" />
      <h2 className="font-heading font-bold text-2xl">Fall 2026 — Showcase videos & congratulations</h2>
      <p className="mt-2 text-sm text-muted-foreground">Four English + French drafts, each with the correct location playlist and an invitation to register for Winter/Spring 2027.</p>
      <p className="mt-2 text-sm font-semibold">Preview only — sending is locked until Ailsa approves enabling this campaign. No emails have been sent.</p>
      <p className="mt-2 text-xs text-muted-foreground">Confirmed audience: Fall 2026 members, including free and confirmed cash/cheque members. Other unpaid registrations, withdrawals and mailing opt-outs are excluded.</p>
    </div>
    {error && <div role="alert" className="border rounded-xl p-4">Could not load the Fall member lists. No emails were sent. <Button variant="outline" onClick={() => refetch()}>Retry member lists</Button></div>}
    <div className="grid gap-4 sm:grid-cols-2">
      {SHOWCASE_LOCATIONS.map(location => <article key={location} className="rounded-2xl border bg-card p-5">
        <h3 className="font-heading font-bold text-xl">{location} — Showcase video</h3>
        <p className="text-sm mt-2 flex gap-2 items-center"><Users className="w-4 h-4" />{isPending ? 'Loading member list…' : error ? 'Member list unavailable' : `${data[location].length} proposed recipients`}</p>
        <a className="block text-sm text-primary underline mt-3" href={SHOWCASE_PLAYLISTS[location]} target="_blank" rel="noopener noreferrer">{location} showcase playlist</a>
        <Button className="mt-4" variant="outline" onClick={() => setPreview(location)}><Eye className="w-4 h-4 mr-2" />Preview {location} email</Button>
        <details className="mt-4 text-sm"><summary className="cursor-pointer">Review proposed recipients</summary>
          {data && <ul className="mt-3 max-h-56 overflow-auto space-y-2">{data[location].map(person => <li key={person.email}>{person.first_name} {person.last_name}<span className="block text-xs text-muted-foreground">{person.email}</span></li>)}</ul>}
        </details>
      </article>)}
    </div>
    <Dialog open={!!preview} onOpenChange={open => !open && setPreview(null)}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-auto">
        <DialogHeader><DialogTitle>{message?.subject}</DialogTitle></DialogHeader>
        <iframe title="Showcase email preview" sandbox="" srcDoc={message?.html} className="w-full h-[65vh] border rounded-lg bg-white" />
      </DialogContent>
    </Dialog>
  </section>;
}
