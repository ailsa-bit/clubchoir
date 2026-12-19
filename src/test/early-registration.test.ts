import { describe, expect, it } from 'vitest';
import { earlyRecipients, creditRecipients, RACHEL_EMAIL, renderCreditWelcome } from '../../supabase/functions/send-campaign/early-registration';
const row = (email: string, payment_status = 'unpaid', location = 'Montreal', session_label = 'winter-spring-2027') => ({ email, payment_status, location, session_label, first_name: 'Singer', last_name: 'Test' });
describe('early-registration campaign audience', () => {
  it('includes only unpaid current-session registrations in the campaign location', () => {
    expect(earlyRecipients([row('yes@example.com'), row('paid@example.com','paid'), row('hudson@example.com','unpaid','Hudson'), row('old@example.com','unpaid','Montreal','fall-2026'),row('withdrawn@example.com','withdrawn')], [], 'Montreal').map(r => r.email)).toEqual(['yes@example.com']);
  });
  it('excludes an email paid at any current-session location, including mixed case', () => {
    expect(earlyRecipients([row(' Person@example.com '), row('person@EXAMPLE.com','paid','Hudson')], [], 'Montreal')).toEqual([]);
  });
  it('does not treat a historical payment as payment for the new session', () => {
    expect(earlyRecipients([row('yes@example.com'),row('yes@example.com','paid','Montreal','fall-2026')], [], 'Montreal')).toHaveLength(1);
  });
  it('honours mailing exclusions and removes duplicate registrations', () => {
    expect(earlyRecipients([row('no@example.com'),row('cash@example.com'),row('archived@example.com'),row('yes@example.com'),row('yes@example.com')], [{email:'no@example.com',crm_tags:['no-email']},{email:'cash@example.com',crm_tags:['no-payment-emails']},{email:'archived@example.com',archived_at:'2026-01-01'}], 'Montreal').map(r => r.email)).toEqual(['yes@example.com']);
  });
  it('does not request payment from free registrations', () => {
    expect(earlyRecipients([row('free@example.com','free')], [], 'Montreal')).toEqual([]);
  });
  it('keeps Rachel out of payment requests even if her old suppression is removed', () => {
    expect(earlyRecipients([row(RACHEL_EMAIL, 'unpaid', 'Pointe-Claire')], [], 'Pointe-Claire')).toEqual([]);
  });
  it('addresses the credit campaign only to Rachel’s current Pointe-Claire registration, once', () => {
    expect(creditRecipients([row('other@example.com','unpaid','Pointe-Claire'),row(RACHEL_EMAIL,'unpaid','Montreal'),row(RACHEL_EMAIL,'unpaid','Pointe-Claire','fall-2026'),row(RACHEL_EMAIL,'unpaid','Pointe-Claire'),row(RACHEL_EMAIL,'unpaid','Pointe-Claire')]).map(r => r.email)).toEqual([RACHEL_EMAIL]);
  });
  it('does not create a credit recipient from a historical registration', () => {
    expect(creditRecipients([row(RACHEL_EMAIL,'unpaid','Pointe-Claire','fall-2026')])).toEqual([]);
  });
  it('never asks Rachel for payment and provides Ailsa’s email to secure her spot', () => {
    const {html} = renderCreditWelcome();
    expect(html).not.toMatch(/280|e-transfer|Interac|Security question|Question de sécurité/);
    expect(html).toContain('nothing for you to pay');
    expect(html).toContain('so I can secure your spot');
    expect(html).toContain('mailto:ailsa@clubchoir.ca');
  });
});
