import { describe, expect, it } from 'vitest';
import { hudsonNewYearAudience } from '@/lib/hudson-new-year-campaign';

const row = (email: string, location = 'Hudson', payment_status = 'paid', session_label = 'fall-2026') => ({ email, location, payment_status, session_label, first_name: 'Singer', last_name: 'Test' });
describe('Hudson New Year draft audience', () => {
  it('includes confirmed Fall Hudson members, even if they have already registered for winter', () => {
    expect(hudsonNewYearAudience([row('paid@example.com'), row('free@example.com', 'Hudson', 'free'), row('cash@example.com', 'Hudson', 'unpaid'), row('paid@example.com', 'Hudson', 'paid', 'winter-spring-2027')], [{ email: 'cash@example.com', crm_tags: ['no-payment-emails'] }]).map(r => r.email).sort()).toEqual(['cash@example.com', 'free@example.com', 'paid@example.com']);
  });
  it('excludes other locations, other sessions, unconfirmed and removed registrations', () => {
    expect(hudsonNewYearAudience([row('other@example.com', 'Montreal'), row('new@example.com', 'Hudson', 'paid', 'winter-spring-2027'), row('unpaid@example.com', 'Hudson', 'unpaid'), { ...row('removed@example.com'), removed_at: '2026-12-30' }], [])).toEqual([]);
  });
  it('honours Fall mailing opt-outs, excludes guests and deduplicates email addresses', () => {
    expect(hudsonNewYearAudience([row('no@example.com'), row('fall@example.com'), row('guest@example.com', 'Hudson', 'unpaid'), row(' YES@example.com '), row('yes@EXAMPLE.com')], [{ email: 'no@example.com', crm_tags: ['no-email'] }, { email: 'fall@example.com', crm_tags: ['no-email-fall-2026'] }, { email: 'guest@example.com', crm_tags: ['guest-list', 'no-payment-emails'] }]).map(r => r.email)).toEqual(['yes@example.com']);
  });
});