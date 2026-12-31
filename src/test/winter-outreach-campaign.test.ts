import { describe, expect, it } from 'vitest';
import { OUTREACH_SEGMENTS, OUTREACH_DRAFTS, OUTREACH_KEYS, montrealPlacesTaken, outreachAudiences, renderOutreach } from '@/lib/winter-outreach-campaign';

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
    expect(emails(lists['ws27-past-interest'])).toEqual(['fallunpaid@x.ca', 'openhouse@x.ca', 'trial@x.ca']);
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
  it('counts every active Montreal registration toward the places taken', () => {
    expect(montrealPlacesTaken([reg('a@x.ca', 'winter-spring-2027', 'paid'), reg('b@x.ca', 'winter-spring-2027', 'unpaid'), reg('c@x.ca', 'winter-spring-2027', 'unpaid', { removed_at: '2026-12-29' }), reg('d@x.ca', 'winter-spring-2027', 'paid', { location: 'Hudson' }), reg('e@x.ca', 'fall-2026', 'paid')])).toBe(2);
  });
  it('holds all four campaigns as drafts with their own tracking keys', () => {
    expect([...OUTREACH_DRAFTS].sort()).toEqual([...OUTREACH_SEGMENTS].sort());
    expect(new Set(Object.values(OUTREACH_KEYS)).size).toBe(4);
  });
});

describe('Winter/Spring 2027 outreach emails', () => {
  it('greets by first name and puts the recipient\'s own location first', () => {
    const t = text(renderOutreach('ws27-returning-unpaid', { first_name: 'Sarah', location: 'Hudson' }, 77).html);
    expect(t).toContain('Hi Sarah,');
    expect(t).toContain('Your choir Hudson Tuesdays at the Legion, 7:00 to 8:30 PM Starting Tuesday, February 16, 2027 Showcase: Tuesday, May 18, 2027');
    expect(t).toContain('7:00 to 8:30 PM: Hudson on Tuesdays at the Legion, starting February 16, Montreal on Mondays at Kensington, starting February 8, Saint-Hubert on Wednesdays at St-Gabriel, starting February 17, and Pointe-Claire on Thursdays at Valois United, starting February 18.');
    expect(t).toContain('Montreal is already at 77 of 100 places, and when we are full, we are full, so I would love to have you settled before the January rush.');
  });
  it('keeps the approved order and a plain greeting when name and location are unknown', () => {
    const t = text(renderOutreach('ws27-new-unpaid', { first_name: '', location: '' }, 81).html);
    expect(t).toContain('Hi, Thank you for registering');
    expect(t).not.toContain('Your choir');
    expect(t).toContain('We meet once a week, 7:00 to 8:30 PM: Montreal on Mondays at Kensington, starting February 8, 2027, Hudson on Tuesdays at the Legion, starting February 16,');
    expect(t).toContain('Montreal is already at 81 of 100 places');
    expect(t).toContain('full refund within three weeks following your purchase');
  });
  it.each(OUTREACH_SEGMENTS)('%s mentions all four locations, $280 and Ailsa\'s sign-off', segment => {
    const t = text(renderOutreach(segment, { first_name: 'Sam', location: 'Pointe-Claire' }, 77).html);
    for (const start of ['starting February 8', 'starting February 16', 'starting February 17', 'starting February 18']) expect(t).toContain(start);
    expect(t).toContain('$280');
    expect(t).toContain('May 17 to 20, 2027');
    expect(t).toContain('Thank you, Ailsa');
    expect(t).not.toMatch(/Kensington Hall|Knox Hall/);
  });
  it('only the unpaid-registration emails ask to ignore the note if already paid; only the Fall-member email offers the waitlist', () => {
    const has = (s: typeof OUTREACH_SEGMENTS[number], phrase: string) => renderOutreach(s, {}, 77).html.includes(phrase);
    expect(OUTREACH_SEGMENTS.filter(s => has(s, 'already sent your payment'))).toEqual(['ws27-returning-unpaid', 'ws27-new-unpaid']);
    expect(OUTREACH_SEGMENTS.filter(s => has(s, 'add you to the waitlist'))).toEqual(['ws27-fall-not-registered']);
  });
});
