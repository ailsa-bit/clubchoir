// Winter/Spring 2027 outreach: four mutually exclusive English campaigns.
// Wording is Ailsa's approved text (Dec 31, 2026); only the greeting, the featured
// location, the order of the four locations and the Montreal figure are filled in.
export const OUTREACH_SEGMENTS = ['ws27-returning-unpaid', 'ws27-new-unpaid', 'ws27-fall-not-registered', 'ws27-past-interest'] as const;
export type OutreachSegment = typeof OUTREACH_SEGMENTS[number];
export const OUTREACH_KEYS = Object.fromEntries(OUTREACH_SEGMENTS.map(s => [s, `winter-spring-2027-${s}-v1`])) as Record<OutreachSegment, string>;
export const isOutreach = (segment: string): segment is OutreachSegment => (OUTREACH_SEGMENTS as readonly string[]).includes(segment);
// Drafts can be previewed, counted and reviewed, but never delivered. Remove a
// campaign from this list only when Ailsa approves it.
export const OUTREACH_DRAFTS: readonly string[] = [...OUTREACH_SEGMENTS];
export const OUTREACH_INFO: Record<OutreachSegment, { title: string; subject: string; description: string }> = {
  'ws27-returning-unpaid': { title: 'Campaign 1 — Returning members, registered but not paid', subject: 'Your spot is waiting', description: 'Returning members with an unpaid Winter/Spring 2027 registration.' },
  'ws27-new-unpaid': { title: 'Campaign 2 — New members, registered but not paid', subject: 'Welcome to Club Choir, here is what happens next', description: 'New members with an unpaid Winter/Spring 2027 registration.' },
  'ws27-fall-not-registered': { title: 'Campaign 3 — Fall 2026 members not yet registered', subject: 'We would love to have you back in February', description: 'Paid Fall 2026 members with no Winter/Spring 2027 registration.' },
  'ws27-past-interest': { title: 'Campaign 4 — Everyone else on Ailsa’s list', subject: 'Thinking about singing with us again?', description: 'Everyone else across members, past sessions, prospects, trials and Open House records, excluding campaigns 1–3, paid Winter/Spring registrations, mailing opt-outs and archived contacts.' },
};

export const OUTREACH_LOCATIONS = ['Montreal', 'Hudson', 'Saint-Hubert', 'Pointe-Claire'] as const;
type Loc = typeof OUTREACH_LOCATIONS[number];
const DETAILS: Record<Loc, { day: string; venue: string; start: string; startLong: string; showcase: string }> = {
  Montreal: { day: 'Mondays', venue: 'Kensington', start: 'February 8', startLong: 'Monday, February 8, 2027', showcase: 'Monday, May 17, 2027' },
  Hudson: { day: 'Tuesdays', venue: 'the Legion', start: 'February 16', startLong: 'Tuesday, February 16, 2027', showcase: 'Tuesday, May 18, 2027' },
  'Saint-Hubert': { day: 'Wednesdays', venue: 'St-Gabriel', start: 'February 17', startLong: 'Wednesday, February 17, 2027', showcase: 'Wednesday, May 19, 2027' },
  'Pointe-Claire': { day: 'Thursdays', venue: 'Valois United', start: 'February 18', startLong: 'Thursday, February 18, 2027', showcase: 'Thursday, May 20, 2027' },
};
export const MONTREAL_PLACES = 100;
export const RACHEL_EMAIL = 'rachelsantini09@gmail.com';
const NEVER = new Set(['testmember@clubchoir.ca', RACHEL_EMAIL]);
const CURRENT = 'winter-spring-2027';

export interface OutreachRegistration {
  email: string; first_name: string; last_name?: string | null; location: string; session_label: string;
  payment_status: string; is_returning_member?: boolean | null; removed_at?: string | null; created_at?: string | null;
}
export interface OutreachContact {
  id?: string; email?: string | null; first_name?: string | null; last_name?: string | null;
  location?: string | null; locations?: string[] | null; created_at?: string | null;
  crm_tags?: string[] | null; archived_at?: string | null;
}
export interface OutreachSources {
  prospects?: OutreachContact[];
  trial_guests?: OutreachContact[];
  open_house_rsvps?: OutreachContact[];
  member_sessions?: { member_id: string; session_name: string }[];
}
export interface OutreachRecipient { email: string; first_name: string; last_name: string; location: string }

const key = (email: unknown) => String(email || '').trim().toLowerCase();
const isLoc = (l: string): l is Loc => (OUTREACH_LOCATIONS as readonly string[]).includes(l);

/** Montreal places taken: every active Winter/Spring 2027 registration, paid or not. */
export function montrealPlacesTaken(registrations: OutreachRegistration[]) {
  return registrations.filter(r => r.session_label === CURRENT && !r.removed_at && r.location === 'Montreal').length;
}

/** The four lists. A person appears in at most one; the earlier campaign wins. */
export function outreachAudiences(registrations: OutreachRegistration[], contacts: OutreachContact[], sources: OutreachSources = {}): Record<OutreachSegment, OutreachRecipient[]> {
  const optedOut = new Set<string>();
  for (const c of contacts) {
    const tags = c.crm_tags || [];
    // Mailing opt-outs are honoured, except for people who asked to be told when this session launches.
    const launch = tags.includes('notify-winter-spring-2027-launch');
    if (c.archived_at || tags.includes('unsubscribed') || (tags.includes('no-email') && !launch)) optedOut.add(key(c.email));
  }
  const active = registrations.filter(r => !r.removed_at).map(r => ({ ...r, email: key(r.email) }));
  const current = active.filter(r => r.session_label === CURRENT);
  const registered = new Set(current.map(r => r.email));
  const paidNow = new Set(current.filter(r => r.payment_status === 'paid').map(r => r.email));
  const owes = (r: OutreachRegistration) => !['paid', 'free'].includes(r.payment_status);
  const rules: Record<OutreachSegment, (r: OutreachRegistration) => boolean> = {
    'ws27-returning-unpaid': r => r.session_label === CURRENT && !!r.is_returning_member && owes(r),
    'ws27-new-unpaid': r => r.session_label === CURRENT && !r.is_returning_member && owes(r),
    'ws27-fall-not-registered': r => r.session_label === 'fall-2026' && r.payment_status === 'paid' && !registered.has(r.email),
    'ws27-past-interest': () => false, // Rebuilt from all record sources below.
  };
  const taken = new Set<string>();
  const out = {} as Record<OutreachSegment, OutreachRecipient[]>;
  for (const segment of OUTREACH_SEGMENTS.slice(0, 3)) {
    const picked = new Map<string, OutreachRegistration>();
    for (const r of active) {
      if (!rules[segment](r)) continue;
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(r.email) || NEVER.has(r.email) || optedOut.has(r.email) || paidNow.has(r.email) || taken.has(r.email)) continue;
      const seen = picked.get(r.email);
      // Someone with several sign-ups is addressed through their most recent one.
      if (!seen || String(r.created_at || '') > String(seen.created_at || '')) picked.set(r.email, r);
    }
    for (const email of picked.keys()) taken.add(email);
    out[segment] = [...picked.values()]
      .map(r => ({ email: r.email, first_name: String(r.first_name || '').trim(), last_name: String(r.last_name || '').trim(), location: isLoc(r.location) ? r.location : '' }))
      .sort((a, b) => `${a.last_name} ${a.first_name} ${a.email}`.localeCompare(`${b.last_name} ${b.first_name} ${b.email}`));
  }
  // Campaigns 1–3 above keep their original selection. Campaign 4 is the
  // complement across every record source, not a previous-registration filter.
  const blocked = new Set(optedOut);
  for (const c of [...contacts, ...(sources.prospects || [])]) {
    if (c.archived_at || (c.crm_tags || []).some(t => ['no-email', 'unsubscribed'].includes(t))) blocked.add(key(c.email));
  }
  // A paid current-session record blocks this campaign even if later removed.
  for (const r of registrations) if (r.session_label === CURRENT && r.payment_status === 'paid') blocked.add(key(r.email));
  const candidates: OutreachContact[] = [
    ...registrations.slice().sort((a, b) => Number(!!a.removed_at) - Number(!!b.removed_at) || String(b.created_at || '').localeCompare(String(a.created_at || ''))),
    ...contacts, ...(sources.prospects || []), ...(sources.trial_guests || []), ...(sources.open_house_rsvps || []),
  ];
  const picked = new Map<string, OutreachRecipient>();
  for (const c of candidates) {
    const email = key(c.email);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || NEVER.has(email) || blocked.has(email) || taken.has(email)) continue;
    const loc = c.location || (c.locations || []).find(isLoc) || '';
    const next = { email, first_name: String(c.first_name || '').trim(), last_name: String(c.last_name || '').trim(), location: isLoc(loc) ? loc : '' };
    const previous = picked.get(email);
    if (!previous) picked.set(email, next);
    else {
      // Preserve the latest registration's details, filling gaps from other records.
      previous.first_name ||= next.first_name;
      previous.last_name ||= next.last_name;
      previous.location ||= next.location;
    }
  }
  out['ws27-past-interest'] = [...picked.values()].sort((a, b) => `${a.last_name} ${a.first_name} ${a.email}`.localeCompare(`${b.last_name} ${b.first_name} ${b.email}`));
  return out;
}

/** Season names in member_sessions are human-readable, not sortable strings. */
export function beforeFall2026(session: string) {
  const match = session.trim().match(/^(winter|spring|summer|fall|autumn)[ -]+(\d{4})$/i);
  if (!match) return false;
  return Number(match[2]) < 2026 || (Number(match[2]) === 2026 && !['fall', 'autumn'].includes(match[1].toLowerCase()));
}

/** Exclusive reporting buckets: tried out, previous unpaid, earlier member, other. */
export function campaign4Breakdown(recipients: OutreachRecipient[], registrations: OutreachRegistration[], contacts: OutreachContact[], sources: OutreachSources = {}) {
  const trial = new Set([...(sources.trial_guests || []).map(r => key(r.email)), ...registrations.filter(r => r.session_label === 'try-a-session').map(r => key(r.email))]);
  const unpaid = new Set(registrations.filter(r => r.payment_status === 'unpaid' && (r.session_label === 'fall-2026' || beforeFall2026(r.session_label))).map(r => key(r.email)));
  const history = sources.member_sessions || [];
  const fall = new Set(history.filter(r => r.session_name.trim().toLowerCase() === 'fall 2026').map(r => r.member_id));
  const earlier = new Set(history.filter(r => beforeFall2026(r.session_name) && !fall.has(r.member_id)).map(r => r.member_id));
  const fallEmails = new Set(contacts.filter(c => c.id && fall.has(c.id)).map(c => key(c.email)));
  const members = new Set(contacts.filter(c => c.id && earlier.has(c.id) && !fallEmails.has(key(c.email))).map(c => key(c.email)));
  const counts = { tried_out: 0, registered_unpaid: 0, earlier_members: 0, other: 0 };
  for (const r of recipients) {
    const email = key(r.email);
    if (trial.has(email)) counts.tried_out++;
    else if (unpaid.has(email)) counts.registered_unpaid++;
    else if (members.has(email)) counts.earlier_members++;
    else counts.other++;
  }
  return counts;
}

const esc = (s: string) => String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
const MAIL = '<a href="mailto:ailsa@clubchoir.ca" style="color:#db2777">ailsa@clubchoir.ca</a>';
const SITE = '<a href="https://clubchoir.ca/register" style="color:#db2777">clubchoir.ca</a>';

/** The four locations in one sentence, the recipient's own first. */
function locationList(own: string, yearOnFirst: boolean) {
  const order = isLoc(own) ? [own, ...OUTREACH_LOCATIONS.filter(l => l !== own)] : [...OUTREACH_LOCATIONS];
  const parts = order.map((l, i) => `${l} on ${DETAILS[l].day} at ${DETAILS[l].venue}, starting ${DETAILS[l].start}${yearOnFirst && i === 0 ? ', 2027' : ''}`);
  return `${parts.slice(0, -1).join(', ')}, and ${parts[parts.length - 1]}`;
}

export function renderOutreach(segment: OutreachSegment, r: { first_name?: string; location?: string }, montrealTaken: number) {
  const own = r.location || '';
  const first = String(r.first_name || '').trim();
  const montreal = `Montreal is already at ${Math.min(montrealTaken, MONTREAL_PLACES)} of ${MONTREAL_PLACES} places, and when we are full, we are full`;
  const firstRehearsals = `Our first rehearsals are the week of February 15, 2027, 7:00 to 8:30 PM: ${locationList(own, false)}.`;
  const alreadyPaid = 'If you have already sent your payment in the last day or two, thank you, and please just ignore this note.';
  const fee = `The session is $280 for 14 weeks, by e-transfer to ${MAIL}, or in cash, and it finishes with a showcase for friends and family in each location, May 17 to 20, 2027.`;
  const registerNow = `You can register at ${SITE}. ${montreal}, so if you are thinking of coming back, I would love to have you settled soon.`;
  const eTransferBox = `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:4px 0 20px"><tr><td style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:16px 18px;line-height:1.6">
<div style="font-size:13px;font-weight:bold;color:#24324a;text-transform:uppercase;letter-spacing:.04em;margin-bottom:6px">How to pay by e-Transfer</div>
<div><strong>Send to:</strong> ${MAIL}</div>
<div><strong>Amount:</strong> $280.00 CAD</div>
<div><strong>Security question:</strong> What is the choir name?</div>
<div><strong>Answer:</strong> clubchoir <em>(one word, all lowercase)</em></div></td></tr></table>`;
  const body: Record<OutreachSegment, string[]> = {
    'ws27-returning-unpaid': [
      isLoc(own) ? `Thank you for registering for Winter/Spring 2027 in ${esc(own)}, it is so good to have you coming back.` : 'Thank you for registering for Winter/Spring 2027, it is so good to have you coming back.',
      'I wanted to write personally because your place is held by your registration, and paying now locks it in.',
      eTransferBox,
      alreadyPaid,
      'I cannot wait to sing with you again.',
    ],
    'ws27-new-unpaid': [
      'Thank you for registering for Winter/Spring 2027, I am so glad you are joining us.',
      `Your place is held by your registration, and paying now locks it in. It is $280 for the whole session, 14 weeks, by e-transfer to ${MAIL}, or in cash. If life changes, you can have a full refund within three weeks following your purchase.`,
      `Here is what the session looks like. We meet once a week, 7:00 to 8:30 PM: ${locationList(own, true)}. We learn ten songs over ten weeks, then spend three weeks putting it all together, and week fourteen is our showcase for friends and family, May 17 to 20, 2027.`,
      'No auditions, no experience needed, and no reading music. You learn by ear, with the words up on a screen, and when you join, everything is on our member portal: the words, the Friday practice recordings, and your song binder, which will be waiting for you on the first night.',
      `${montreal}, so if you know you want to sing with us, now is the time.`,
      alreadyPaid,
      'I cannot wait to meet you.',
    ],
    'ws27-fall-not-registered': [
      'I have been thinking of you as we get ready for Winter/Spring 2027, and I wanted to write personally to say we would love to have you back.',
      'It is the same format, same feeling, ten new songs, and your binder from last session is ready to go. No auditions, no experience needed, you learn by ear, in a new and exciting way, and we sing together, learn together, laugh together.',
      `${firstRehearsals} ${fee}`,
      registerNow,
      'If you were hoping to try out first, please email me and I will add you to the waitlist. If numbers allow, waitlisted singers may try out on the first night, but there is no guarantee of a place, so registering is the way to be sure of your spot.',
      'I hope to see you in February.',
    ],
    'ws27-past-interest': [
      'You were part of Club Choir before, or came along to try it out, and I have been thinking of you as we get ready for Winter/Spring 2027.',
      'If you have been thinking about another session with us, now is the time. It is the same format, same feeling, ten new songs, no auditions, no experience needed, you learn by ear, in a new and exciting way, and we sing together, learn together, laugh together.',
      `${firstRehearsals} ${fee}`,
      registerNow,
      'I hope to see you in February.',
    ],
  };
  const p = (text: string) => `<p style="margin:0 0 16px">${text}</p>`;
  const block = (item: string) => item.startsWith('<table') ? item : p(item);
  const d = isLoc(own) ? DETAILS[own] : null;
  const showcaseLine = segment === 'ws27-returning-unpaid' ? '' : `\n<div>Showcase: ${d?.showcase}</div>`;
  const featured = d ? `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:4px 0 20px"><tr><td style="background:#fdf2f8;border-left:5px solid #db2777;border-radius:8px;padding:16px 18px;line-height:1.6">
<div style="font-size:13px;font-weight:bold;color:#db2777;text-transform:uppercase;letter-spacing:.04em">Your choir</div>
<div style="font-size:20px;font-weight:bold;color:#24324a">${esc(own)}</div>
<div>${d.day} at ${d.venue}, 7:00 to 8:30 PM</div>
<div>Starting <strong>${d.startLong}</strong></div>${showcaseLine}</td></tr></table>` : '';
  const [opening, ...rest] = body[segment];
  return {
    subject: OUTREACH_INFO[segment].subject,
    html: `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head><body style="margin:0;background:#ffffff;font-family:Arial,sans-serif;color:#24324a"><table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td align="center"><table role="presentation" width="600" style="width:100%;max-width:600px" cellspacing="0" cellpadding="0"><tr><td style="padding:32px 24px;font-size:16px;line-height:1.7;border-top:6px solid #db2777"><h1 style="margin:0 0 20px;font-size:26px;color:#db2777">Club Choir</h1>
${p(first ? `Hi ${esc(first)},` : 'Hi,')}
${p(opening)}
${featured}
${rest.map(block).join('\n')}
${p('Thank you,<br>Ailsa')}
<p style="margin:28px 0 0;padding-top:14px;border-top:1px solid #dbe1e8;font-size:12px;color:#7b8794">You are receiving this because you signed up with Club Choir. To stop receiving these emails, reply or write to ${MAIL}.</p>
</td></tr></table></td></tr></table></body></html>`,
  };
}
