import { describe, expect, it } from 'vitest';
import { OUTREACH_SEGMENTS, OUTREACH_DRAFTS, OUTREACH_KEYS, montrealPlacesTaken, outreachAudiences, campaign4Breakdown, beforeFall2026, renderOutreach } from '@/lib/winter-outreach-campaign';

const reg = (email: string, session_label: string, payment_status: string, extra: Record<string, unknown> = {}) => ({ email, session_label, payment_status, first_name: 'Sarah', last_name: 'Test', location: 'Montreal', is_returning_member: false, ...extra });
const emails = (list: { email: string }[]) => list.map(r => r.email).sort();
const text = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');

describe('Winter/Spring 2027 outreach lists', () => {
  const rows = [
    reg('returning@x.ca', 'winter-spring-2027', 'unpaid', { is_returning_member: true }), reg('returning@x.ca', 'fall-2026', 'paid'),
    reg('new@x.ca', 'winter-spring-2027', 'unpaid'), reg('new@x.ca', 'try-a-session', 'free'),
    reg('fall@x.ca', 'fall-2026', 'paid'), reg('fall@x.ca', 'open-house-2026', 'free'),
    reg('trial@x.ca', 'try-a-session', 'free'), reg('openhouse@x.ca', 'open-house-2026', 'free'), reg('fallunpaid@x.ca', 'fall-2026', 'unpaid'),
    reg('paid@x.ca', 'winter-spring-2027', 'paid'), reg('paid@x.ca', 'fall-2026', 'paid'), reg('PAID@x.ca', 'winter-spring-2027', 'unpaid', { location: 'Hudson' }),
    reg('rachelsantini09@gmail.com', 'winter-spring-2027', 'unpaid', { is_returning_member: true }),
    reg('refunded@x.ca', 'fall-2026', 'refunded'), reg('withdrawn@x.ca', 'fall-2026', 'withdrawn'),
    reg('gone@x.ca', 'fall-2026', 'paid', { removed_at: '2026-10-01' }),
    reg('both@x.ca', 'winter-spring-2027', 'unpaid', { is_returning_member: true }), reg('both@x.ca', 'winter-spring-2027', 'unpaid', { location: 'Hudson' }),
  ];
  const lists = outreachAudiences(rows, []);

  it('builds each list from its own rule', () => {
    expect(emails(lists['ws27-returning-unpaid'])).toEqual(['both@x.ca', 'returning@x.ca']);
    expect(emails(lists['ws27-new-unpaid'])).toEqual(['new@x.ca']);
    expect(emails(lists['ws27-fall-not-registered'])).toEqual(['fall@x.ca']);
    expect(emails(lists['ws27-past-interest'])).toEqual(['fallunpaid@x.ca', 'gone@x.ca', 'openhouse@x.ca', 'refunded@x.ca', 'trial@x.ca', 'withdrawn@x.ca']);
  });
  it('never puts one person on two lists', () => {
    const all = OUTREACH_SEGMENTS.flatMap(s => lists[s].map(r => r.email));
    expect(new Set(all).size).toBe(all.length);
  });
  it('leaves out anyone paid for Winter/Spring 2027, and Rachel Santini, from all four', () => {
    const all = OUTREACH_SEGMENTS.flatMap(s => lists[s].map(r => r.email));
    expect(all).not.toContain('paid@x.ca');
    expect(all).not.toContain('rachelsantini09@gmail.com');
  });
  it('honours mailing opt-outs but keeps people who asked for the launch notice', () => {
    const out = outreachAudiences([reg('no@x.ca', 'fall-2026', 'paid'), reg('launch@x.ca', 'fall-2026', 'paid'), reg('archived@x.ca', 'try-a-session', 'free'), reg('unsub@x.ca', 'open-house-2026', 'free')],
      [{ email: 'NO@x.ca', crm_tags: ['no-email'] }, { email: 'launch@x.ca', crm_tags: ['no-email', 'notify-winter-spring-2027-launch'] }, { email: 'archived@x.ca', archived_at: '2026-09-01' }, { email: 'unsub@x.ca', crm_tags: ['unsubscribed'] }]);
    expect(OUTREACH_SEGMENTS.flatMap(s => out[s].map(r => r.email))).toEqual(['launch@x.ca']);
  });
  it('keeps people who asked to join Fall 2027 off all four lists', () => {
    const out = outreachAudiences([
      reg('returning@x.ca', 'winter-spring-2027', 'unpaid', { is_returning_member: true }),
      reg('new@x.ca', 'winter-spring-2027', 'unpaid'),
      reg('fall@x.ca', 'fall-2026', 'paid'),
      reg('past@x.ca', 'try-a-session', 'free'),
    ], [
      { email: 'RETURNING@x.ca', crm_tags: ['fall-2027'] },
      { email: 'new@x.ca', crm_tags: ['fall-2027'] },
      { email: 'fall@x.ca', crm_tags: ['fall-2027'] },
      { email: 'past@x.ca', crm_tags: ['fall-2027'] },
    ]);
    expect(OUTREACH_SEGMENTS.flatMap(s => out[s].map(r => r.email))).toEqual([]);
  });
  it('includes everyone remaining from all record sources and keeps campaigns 1–3 unchanged', () => {
    const contacts = [{ id: 'old', email: 'old@x.ca', first_name: 'Older', location: 'Hudson' }, { id: 'recent', email: 'recent@x.ca', first_name: 'Recent', location: 'Montreal' }];
    const sources = {
      prospects: [{ email: 'prospect@x.ca', first_name: 'Pat', locations: ['Pointe-Claire'] }],
      trial_guests: [{ email: 'trial-only@x.ca', first_name: 'Terry', location: 'Saint-Hubert' }, { email: 'PROSPECT@x.ca' }],
      open_house_rsvps: [{ email: 'rsvp-only@x.ca' }],
      member_sessions: [{ member_id: 'old', session_name: 'Fall 2025' }, { member_id: 'recent', session_name: 'Winter 2026' }, { member_id: 'recent', session_name: 'Fall 2026' }],
    };
    const registrations = [...rows, reg('older-unpaid@x.ca', 'winter-2025', 'unpaid')];
    const out = outreachAudiences(registrations, contacts, sources);
    for (const segment of OUTREACH_SEGMENTS.slice(0, 3)) expect(out[segment]).toEqual(lists[segment]);
    expect(emails(out['ws27-past-interest'])).toEqual(['fallunpaid@x.ca', 'gone@x.ca', 'old@x.ca', 'older-unpaid@x.ca', 'openhouse@x.ca', 'prospect@x.ca', 'recent@x.ca', 'refunded@x.ca', 'rsvp-only@x.ca', 'trial-only@x.ca', 'trial@x.ca', 'withdrawn@x.ca']);
    expect(out['ws27-past-interest'].find(r => r.email === 'prospect@x.ca')?.location).toBe('Pointe-Claire');
    expect(campaign4Breakdown(out['ws27-past-interest'], registrations, contacts, sources)).toEqual({ tried_out: 3, registered_unpaid: 2, earlier_members: 1, other: 6 });
  });
  it('removes centrally unsubscribed people from all four lists, including non-members', () => {
    const out = outreachAudiences([
      reg('returning@x.ca', 'winter-spring-2027', 'unpaid', { is_returning_member: true }),
      reg('new@x.ca', 'winter-spring-2027', 'unpaid'),
      reg('fall@x.ca', 'fall-2026', 'paid'),
      reg('past@x.ca', 'try-a-session', 'free'),
    ], [], { unsubscribedEmails: ['RETURNING@x.ca', 'new@x.ca', 'fall@x.ca', 'past@x.ca'] });
    expect(OUTREACH_SEGMENTS.flatMap(s => out[s].map(r => r.email))).toEqual([]);
  });
  it('blocks do-not-email and archived contacts even when another source lists them', () => {
    const contacts = [{ email: 'no@x.ca', crm_tags: ['no-email', 'notify-winter-spring-2027-launch'] }, { email: 'archived@x.ca', archived_at: '2026-01-01' }, { email: 'unsub@x.ca', crm_tags: ['unsubscribed'] }];
    const sources = { prospects: contacts.map(c => ({ email: c.email })), trial_guests: [{ email: 'rachelsantini09@gmail.com' }] };
    expect(outreachAudiences([], contacts, sources)['ws27-past-interest']).toEqual([]);
  });
  it('excludes paid current-session records, including removed ones, and deduplicates across sources', () => {
    const registrations = [reg('paid@x.ca', 'winter-spring-2027', 'paid', { removed_at: '2026-12-01' }), reg('same@x.ca', 'fall-2026', 'unpaid', { first_name: 'Sarah', location: 'Hudson' })];
    const out = outreachAudiences(registrations, [{ email: 'PAID@x.ca' }, { email: ' SAME@x.ca ', first_name: 'Other' }], { prospects: [{ email: 'same@x.ca' }] });
    expect(out['ws27-past-interest']).toEqual([{ email: 'same@x.ca', first_name: 'Sarah', last_name: 'Test', location: 'Hudson' }]);
  });
  it('does not count a duplicate member record as pre-Fall when the same email joined Fall 2026', () => {
    const contacts = [{ id: 'old', email: 'same@x.ca' }, { id: 'fall', email: 'SAME@x.ca' }];
    const sources = { member_sessions: [{ member_id: 'old', session_name: 'Fall 2025' }, { member_id: 'fall', session_name: 'Fall 2026' }] };
    const list = outreachAudiences([], contacts, sources)['ws27-past-interest'];
    expect(campaign4Breakdown(list, [], contacts, sources)).toEqual({ tried_out: 0, registered_unpaid: 0, earlier_members: 0, other: 1 });
  });
  it('recognizes sessions before Fall 2026 across years and seasons', () => {
    expect(['Fall 2025', 'Winter 2025', 'Winter 2026', 'Spring 2026', 'Summer 2026'].map(beforeFall2026)).toEqual([true, true, true, true, true]);
    expect(['Fall 2026', 'Winter 2027', 'Fall 2027', 'unknown'].map(beforeFall2026)).toEqual([false, false, false, false]);
  });
  it('counts every active Montreal registration toward the places taken', () => {
    expect(montrealPlacesTaken([reg('a@x.ca', 'winter-spring-2027', 'paid'), reg('b@x.ca', 'winter-spring-2027', 'unpaid'), reg('c@x.ca', 'winter-spring-2027', 'unpaid', { removed_at: '2026-12-29' }), reg('d@x.ca', 'winter-spring-2027', 'paid', { location: 'Hudson' }), reg('e@x.ca', 'fall-2026', 'paid')])).toBe(2);
  });
  it('unlocks all four approved campaigns and retains their own tracking keys', () => {
    expect(OUTREACH_SEGMENTS.filter(segment => OUTREACH_DRAFTS.includes(segment))).toEqual([]);
    expect(new Set(Object.values(OUTREACH_KEYS)).size).toBe(4);
  });
});

describe('Winter/Spring 2027 outreach emails', () => {
  it('makes Campaign 1 location-specific with e-transfer details only and no Montreal, showcase, or cash references', () => {
    const email = renderOutreach('ws27-returning-unpaid', { first_name: 'Sarah', location: 'Hudson' }, 77);
    const t = text(email.html);
    expect(email.subject).toBe('Looking forward to singing with you again');
    expect(t).toContain('Hi Sarah,');
    expect(t).toContain('Thank you for registering for Winter/Spring 2027 in Hudson, it is so good to have you coming back.');
    expect(t).toContain('Your choir Hudson Tuesdays at the Legion, 7:00 to 8:30 PM Starting Tuesday, February 16, 2027');
    expect(t).toContain('How to pay by e-Transfer');
    expect(t).toContain('ailsa@clubchoir.ca');
    expect(t).toContain('$280.00 CAD');
    expect(t).toContain('What is the choir name?');
    expect(t).toContain('clubchoir');
    expect(t).not.toMatch(/Montreal|Saint-Hubert|Pointe-Claire|Showcase|May 17|May 18|cash|January rush|first rehearsals are the week/i);
  });
  it('makes Campaigns 2, 3, and 4 location-specific with no showcase dates, cash, or Montreal spot counts', () => {
    const c2 = renderOutreach('ws27-new-unpaid', { first_name: 'Sarah', location: 'Hudson' }, 77);
    const t2 = text(c2.html);
    expect(c2.subject).toBe('Looking forward to welcoming you to Club Choir');
    expect(t2).toContain('Thank you for registering for Winter/Spring 2027 in Hudson, I am so glad you are joining us.');
    expect(t2).toContain('Your choir Hudson Tuesdays at the Legion, 7:00 to 8:30 PM Starting Tuesday, February 16, 2027');
    expect(t2).toContain('How to pay by e-Transfer');
    expect(t2).toContain('full refund within three weeks following your purchase');
    expect(t2).not.toMatch(/Montreal|Saint-Hubert|Pointe-Claire|May 17|May 18|cash|of 100 places/i);

    const t3 = text(renderOutreach('ws27-fall-not-registered', { first_name: 'Sarah', location: 'Hudson' }, 77).html);
    expect(t3).toContain('Hi Sarah,');
    expect(t3).toContain('Winter/Spring 2027 in Hudson');
    expect(t3).toContain('Your choir Hudson Tuesdays at the Legion, 7:00 to 8:30 PM Starting Tuesday, February 16, 2027');
    expect(t3).toContain('clubchoir.ca');
    expect(t3).toContain('Register first');
    expect(t3).toContain('receive the e-Transfer details in your registration email');
    expect(t3).not.toContain('How to pay by e-Transfer');
    expect(t3).not.toMatch(/binder|No auditions|learn by ear|Montreal|Saint-Hubert|Pointe-Claire|Showcase|May 17|May 18|cash|waitlist|of 100 places/i);

    const t4 = text(renderOutreach('ws27-past-interest', { first_name: 'Sarah', location: 'Hudson' }, 77).html);
    expect(t4).toContain('Hi Sarah,');
    expect(t4).toContain('Winter/Spring 2027 in Hudson');
    expect(t4).toContain('Your choir Hudson Tuesdays at the Legion, 7:00 to 8:30 PM Starting Tuesday, February 16, 2027');
    expect(t4).toContain('clubchoir.ca');
    expect(t4).toContain('Please register before sending payment');
    expect(t4).not.toMatch(/Montreal|Saint-Hubert|Pointe-Claire|Showcase|May 17|May 18|cash|of 100 places/i);
  });
  it('lists all four choirs and uses a plain greeting on Campaign 4 when name and location are unknown', () => {
    const t = text(renderOutreach('ws27-past-interest', { first_name: '', location: '' }, 81).html);
    expect(t).toContain('Hi, I wanted to get in touch');
    expect(t).not.toContain('Your choir');
    expect(t).toContain('Montreal on Mondays at Kensington (starting February 8)');
    expect(t).toContain('Pointe-Claire on Thursdays at Valois United (starting February 18)');
    expect(t).not.toMatch(/Showcase|May 17|cash|of 100 places/i);
  });
  it.each(OUTREACH_SEGMENTS)('%s mentions $280, Ailsa\'s sign-off, and no hall names', segment => {
    const t = text(renderOutreach(segment, { first_name: 'Sam', location: 'Pointe-Claire' }, 77).html);
    expect(t).toContain('$280');
    expect(t).toContain('Tra-la-la, Ailsa');
    expect(t).not.toMatch(/Kensington Hall|Knox Hall/);
  });
  it('keeps the footer line and adds the personalized unsubscribe link', () => {
    const url = 'https://clubchoir.ca/unsubscribe?token=signed-token';
    const html = renderOutreach('ws27-returning-unpaid', { first_name: 'Sarah', location: 'Hudson' }, 77, url).html;
    expect(html).toContain('To stop receiving these emails, reply or write to');
    expect(html).toContain(`href="${url}"`);
    expect(html).toContain('>Unsubscribe</a>');
  });
  it('only the unpaid-registration emails ask to ignore the note if already paid', () => {
    const has = (s: typeof OUTREACH_SEGMENTS[number], phrase: string) => renderOutreach(s, {}, 77).html.includes(phrase);
    expect(OUTREACH_SEGMENTS.filter(s => has(s, 'already sent your payment'))).toEqual(['ws27-returning-unpaid', 'ws27-new-unpaid']);
  });
});
