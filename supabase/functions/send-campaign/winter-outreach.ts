// Winter/Spring 2027 outreach: four mutually exclusive English campaigns.
// Wording is Ailsa's approved text (Dec 31, 2026); only the greeting, the featured
// location, the order of the four locations and the Montreal figure are filled in.
export const OUTREACH_SEGMENTS = ['ws27-returning-unpaid', 'ws27-new-unpaid', 'ws27-fall-not-registered', 'ws27-past-interest'] as const;
export type OutreachSegment = typeof OUTREACH_SEGMENTS[number];
export const OUTREACH_KEYS = Object.fromEntries(OUTREACH_SEGMENTS.map(s => [s, `winter-spring-2027-${s}-v1`])) as Record<OutreachSegment, string>;
export const isOutreach = (segment: string): segment is OutreachSegment => (OUTREACH_SEGMENTS as readonly string[]).includes(segment);
// Drafts can be previewed, counted and reviewed, but never delivered. Remove a
// campaign from this list only when Ailsa approves it.
// Ailsa approved all four final bilingual campaigns on December 31, 2026.
// Delivery still requires her recipient review and explicit send confirmation.
export const OUTREACH_DRAFTS: readonly string[] = [];
export const OUTREACH_INFO: Record<OutreachSegment, { title: string; subject: string; description: string }> = {
  'ws27-returning-unpaid': { title: 'Campaign 1 — Returning members, registered but not paid', subject: 'Looking forward to singing with you again', description: 'Returning members with an unpaid Winter/Spring 2027 registration.' },
  'ws27-new-unpaid': { title: 'Campaign 2 — New members, registered but not paid', subject: 'Looking forward to welcoming you to Club Choir', description: 'New members with an unpaid Winter/Spring 2027 registration.' },
  'ws27-fall-not-registered': { title: 'Campaign 3 — Fall 2026 members not yet registered', subject: 'We would love to have you back in February', description: 'Paid Fall 2026 members with no Winter/Spring 2027 registration.' },
  'ws27-past-interest': { title: 'Campaign 4 — Everyone else on Ailsa’s list', subject: 'Would you like to sing with us this February?', description: 'Everyone else across members, past sessions, prospects, trials and Open House records, excluding campaigns 1–3, paid Winter/Spring registrations, mailing opt-outs and archived contacts.' },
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
  unsubscribedEmails?: string[];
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
  const optedOut = new Set<string>((sources.unsubscribedEmails || []).map(key));
  // People who asked to join a later session (Fall 2027) skip this session's
  // outreach but stay on the email list for that later session.
  const laterSession = new Set<string>();
  for (const c of contacts) {
    const tags = c.crm_tags || [];
    // Mailing opt-outs are honoured, except for people who asked to be told when this session launches.
    const launch = tags.includes('notify-winter-spring-2027-launch');
    if (c.archived_at || tags.includes('unsubscribed') || (tags.includes('no-email') && !launch)) optedOut.add(key(c.email));
    if (tags.includes('fall-2027')) laterSession.add(key(c.email));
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
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(r.email) || NEVER.has(r.email) || optedOut.has(r.email) || laterSession.has(r.email) || paidNow.has(r.email) || taken.has(r.email)) continue;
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
  const blocked = new Set([...optedOut, ...laterSession]);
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

export function renderOutreach(segment: OutreachSegment, r: { first_name?: string; location?: string }, _montrealTaken = 0, unsubscribeUrl = '') {
  const own = r.location || '';
  const first = String(r.first_name || '').trim();
  const alreadyPaid = 'If you have already sent your payment in the last day or two, thank you, and please just ignore this note.';
  const allLocationsLine = 'We meet once a week, 7:00 to 8:30 PM: Montreal on Mondays at Kensington (starting February 8), Hudson on Tuesdays at the Legion (starting February 16), Saint-Hubert on Wednesdays at St-Gabriel (starting February 17), and Pointe-Claire on Thursdays at Valois United (starting February 18).';
  const eTransferBox = `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:4px 0 20px"><tr><td style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:16px 18px;line-height:1.6">
<div style="font-size:13px;font-weight:bold;color:#24324a;text-transform:uppercase;letter-spacing:.04em;margin-bottom:6px">How to pay by e-Transfer</div>
<div><strong>Send to:</strong> ${MAIL}</div>
<div><strong>Amount:</strong> $280.00 CAD</div>
<div><strong>Security question:</strong> What is the choir name?</div>
<div><strong>Answer:</strong> clubchoir <em>(one word, all lowercase)</em></div></td></tr></table>`;
  const body: Record<OutreachSegment, string[]> = {
    'ws27-returning-unpaid': [
      isLoc(own) ? `Thank you for registering for Winter/Spring 2027 in ${esc(own)}, it is so good to have you coming back.` : 'Thank you for registering for Winter/Spring 2027, it is so good to have you coming back.',
      'There is just your session payment left to complete your registration. You’ll find the e-Transfer details below.',
      eTransferBox,
      alreadyPaid,
      'Wishing you a happy New Year — I’m looking forward to singing with you again in 2027.',
    ],
    'ws27-new-unpaid': [
      isLoc(own) ? `Thank you for registering for Winter/Spring 2027 in ${esc(own)}, I am so glad you are joining us.` : 'Thank you for registering for Winter/Spring 2027, I am so glad you are joining us.',
      'I’m looking forward to welcoming you on your first night. You don’t need any singing experience — we’ll learn together, and I’ll help you find your feet.',
      'We’ll spend 14 weeks together, learning ten songs and finishing with a showcase for friends and family. Your song binder will be waiting on the first night, and you’ll have words and Friday practice recordings on the member portal.',
      'To complete your registration, please send your $280 session payment using the e-Transfer details below.',
      eTransferBox,
      'If life changes, you can have a full refund within three weeks following your purchase.',
      alreadyPaid,
      'Wishing you a happy New Year — I’m looking forward to welcoming you and singing together in 2027.',
    ],
    'ws27-fall-not-registered': [
      isLoc(own) ? `I have been thinking of you as we get ready for Winter/Spring 2027 in ${esc(own)}, and I wanted to write personally to say we would love to have you back.` : 'I have been thinking of you as we get ready for Winter/Spring 2027, and I wanted to write personally to say we would love to have you back.',
      'Ten new songs, the same great energy, and another 14 weeks of singing together. I would love to share another session of singing with you.',
      `If you’d like to join us again, please register at ${SITE}. The session is $280. Register first, and you’ll receive the e-Transfer details in your registration email.`,
      'Wishing you a happy New Year — I hope we’ll be singing together again in 2027.',
    ],
    'ws27-past-interest': [
      isLoc(own) ? `I wanted to get in touch as we get ready for Winter/Spring 2027 in ${esc(own)}.` : 'I wanted to get in touch as we get ready for Winter/Spring 2027.',
      'If singing with Club Choir is something you’d enjoy, I’d love to welcome you.',
      'No auditions or music-reading needed — we learn by ear and enjoy singing together. We’ll share ten new songs over 14 weeks.',
      ...(!isLoc(own) ? [allLocationsLine] : []),
      `If you’d like to join us, please register at ${SITE}. The session is $280, and you’ll receive the e-Transfer details once you’ve registered. Please register before sending payment.`,
      'Wishing you a happy New Year — perhaps 2027 will be a year of singing together!',
    ],
  };
  const p = (text: string) => `<p style="margin:0 0 16px">${text}</p>`;
  const block = (item: string) => item.startsWith('<table') ? item : p(item);
  const d = isLoc(own) ? DETAILS[own] : null;
  const featured = d ? `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:4px 0 20px"><tr><td style="background:#fdf2f8;border-left:5px solid #db2777;border-radius:8px;padding:16px 18px;line-height:1.6">
<div style="font-size:13px;font-weight:bold;color:#db2777;text-transform:uppercase;letter-spacing:.04em">Your choir</div>
<div style="font-size:20px;font-weight:bold;color:#24324a">${esc(own)}</div>
<div>${d.day} at ${d.venue}, 7:00 to 8:30 PM</div>
<div>Starting <strong>${d.startLong}</strong></div></td></tr></table>` : '';
  const frenchLocation = own === 'Montreal' ? 'Montréal' : own;
  const whereFr = isLoc(own) ? ` à ${esc(frenchLocation)}` : '';
  const transferFr = `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:4px 0 20px"><tr><td style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:16px 18px;line-height:1.6">
<div style="font-size:13px;font-weight:bold;color:#24324a;text-transform:uppercase;letter-spacing:.04em;margin-bottom:6px">Comment payer par virement Interac</div>
<div><strong>Destinataire :</strong> ${MAIL}</div>
<div><strong>Montant :</strong> 280,00 $ CAD</div>
<div><strong>Question de sécurité :</strong> What is the choir name? <em>(Quel est le nom de la chorale ?)</em></div>
<div><strong>Réponse :</strong> clubchoir <em>(un seul mot, tout en minuscules)</em></div></td></tr></table>`;
  const paidFr = 'Si vous avez déjà envoyé votre paiement au cours des derniers jours, merci ! Vous pouvez simplement ignorer ce rappel.';
  const french: Record<OutreachSegment, string[]> = {
    'ws27-returning-unpaid': [
      `Merci de vous être inscrit à la session Hiver/Printemps 2027${whereFr}. Je suis tellement heureuse de vous retrouver.`,
      'Il ne reste que le paiement de la session pour compléter votre inscription. Vous trouverez les renseignements pour le virement Interac ci-dessous.',
      transferFr, paidFr,
      'Je vous souhaite une bonne année — j’ai hâte de chanter à nouveau avec vous en 2027.',
    ],
    'ws27-new-unpaid': [
      `Merci de vous être inscrit à la session Hiver/Printemps 2027${whereFr}. Je suis tellement heureuse que vous vous joigniez à nous.`,
      'J’ai hâte de vous accueillir à votre première soirée. Aucune expérience en chant n’est nécessaire — nous apprendrons ensemble, et je vous aiderai à vous sentir à l’aise.',
      'Nous passerons 14 semaines ensemble à apprendre dix chansons, pour terminer avec un spectacle pour nos proches. Votre cartable de chansons vous attendra à la première soirée, et vous trouverez les paroles et les enregistrements de pratique du vendredi sur le portail des membres.',
      'Pour compléter votre inscription, veuillez envoyer votre paiement de 280 $ en suivant les renseignements pour le virement Interac ci-dessous.',
      transferFr,
      'Si votre situation change, vous pouvez obtenir un remboursement complet dans les trois semaines suivant votre achat.',
      paidFr,
      'Je vous souhaite une bonne année — j’ai hâte de vous accueillir et de chanter ensemble en 2027.',
    ],
    'ws27-fall-not-registered': [
      `Je pense à vous alors que nous préparons la session Hiver/Printemps 2027${whereFr}, et je voulais vous écrire personnellement pour vous dire que nous aimerions beaucoup vous retrouver.`,
      'Dix nouvelles chansons, la même belle énergie et 14 autres semaines à chanter ensemble. J’aimerais beaucoup partager une autre session de chant avec vous.',
      `Si vous souhaitez revenir, inscrivez-vous sur ${SITE}. La session coûte 280 $. Inscrivez-vous d’abord : vous recevrez les renseignements pour le virement Interac dans votre courriel de confirmation d’inscription.`,
      'Je vous souhaite une bonne année — j’espère que nous chanterons à nouveau ensemble en 2027.',
    ],
    'ws27-past-interest': [
      `Je voulais vous donner des nouvelles alors que nous préparons la session Hiver/Printemps 2027${whereFr}.`,
      'Si chanter avec Club Choir vous tente, j’aimerais beaucoup vous accueillir.',
      'Pas d’audition ni besoin de savoir lire la musique — nous apprenons à l’oreille et prenons plaisir à chanter ensemble. Nous découvrirons dix nouvelles chansons au fil de 14 semaines.',
      ...(!isLoc(own) ? ['Nous nous retrouvons une fois par semaine, de 19 h à 20 h 30 : Montréal les lundis à Kensington (dès le 8 février), Hudson les mardis à la Légion (dès le 16 février), Saint-Hubert les mercredis à St-Gabriel (dès le 17 février) et Pointe-Claire les jeudis à Valois United (dès le 18 février).'] : []),
      `Si vous souhaitez vous joindre à nous, inscrivez-vous sur ${SITE}. La session coûte 280 $, et vous recevrez les renseignements pour le virement Interac après votre inscription. Veuillez vous inscrire avant d’envoyer votre paiement.`,
      'Je vous souhaite une bonne année — peut-être que 2027 sera une année où nous chanterons ensemble !',
    ],
  };
  const datesFr: Record<Loc, { day: string; venue: string; start: string }> = {
    Montreal: { day: 'Les lundis', venue: 'Kensington', start: 'lundi 8 février 2027' },
    Hudson: { day: 'Les mardis', venue: 'la Légion', start: 'mardi 16 février 2027' },
    'Saint-Hubert': { day: 'Les mercredis', venue: 'St-Gabriel', start: 'mercredi 17 février 2027' },
    'Pointe-Claire': { day: 'Les jeudis', venue: 'Valois United', start: 'jeudi 18 février 2027' },
  };
  const f = isLoc(own) ? datesFr[own] : null;
  const featuredFr = f ? `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:4px 0 20px"><tr><td style="background:#fdf2f8;border-left:5px solid #db2777;border-radius:8px;padding:16px 18px;line-height:1.6">
<div style="font-size:13px;font-weight:bold;color:#db2777;text-transform:uppercase;letter-spacing:.04em">Votre chorale</div>
<div style="font-size:20px;font-weight:bold;color:#24324a">${esc(frenchLocation)}</div>
<div>${f.day} à ${f.venue}, de 19 h à 20 h 30</div>
<div>Début : <strong>${f.start}</strong></div></td></tr></table>` : '';
  const [openingFr, ...restFr] = french[segment];
  const frenchHtml = `<div lang="fr" style="margin-top:32px;padding-top:24px;border-top:1px solid #dbe1e8">
<h2 style="font-size:18px;color:#db2777;margin:0 0 20px">Version française</h2>
${p(first ? `Bonjour ${esc(first)},` : 'Bonjour,')}
${p(openingFr)}${featuredFr}${restFr.map(block).join('\n')}
${p('Tra-la-la,<br>Ailsa')}</div>`;
  const [opening, ...rest] = body[segment];
  const unsubscribeLink = unsubscribeUrl ? ` &nbsp;·&nbsp; <a href="${esc(unsubscribeUrl)}" style="color:#7b8794;text-decoration:underline">Unsubscribe</a>` : '';
  return {
    subject: OUTREACH_INFO[segment].subject,
    html: `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head><body style="margin:0;background:#ffffff;font-family:Arial,sans-serif;color:#24324a"><table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td align="center"><table role="presentation" width="600" style="width:100%;max-width:600px" cellspacing="0" cellpadding="0"><tr><td style="padding:32px 24px;font-size:16px;line-height:1.7;border-top:6px solid #db2777"><h1 style="margin:0 0 20px;font-size:26px;color:#db2777">Club Choir</h1>
${p(first ? `Hi ${esc(first)},` : 'Hi,')}
${p(opening)}
${featured}
${rest.map(block).join('\n')}
${p('Tra-la-la,<br>Ailsa')}
${frenchHtml}
<p style="margin:28px 0 0;padding-top:14px;border-top:1px solid #dbe1e8;font-size:12px;color:#7b8794">You are receiving this because you signed up with Club Choir. To stop receiving these emails, reply or write to ${MAIL}.${unsubscribeLink}<br>Vous recevez ce courriel parce que vous avez manifesté votre intérêt pour Club Choir. Pour ne plus recevoir ces courriels, répondez à ce message ou écrivez à ${MAIL}.${unsubscribeUrl ? ` &nbsp;·&nbsp; <a href="${esc(unsubscribeUrl)}" style="color:#7b8794;text-decoration:underline">Se désabonner</a>` : ''}</p>
</td></tr></table></td></tr></table></body></html>`,
  };
}
