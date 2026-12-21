import { describe, expect, it } from 'vitest';
import { SHOWCASE_LOCATIONS, SHOWCASE_PLAYLISTS, renderShowcaseCampaign, showcaseAudience } from '@/lib/fall-showcase-campaign';
const row = (email: string, payment_status = 'paid', location = 'Montreal', session_label = 'fall-2026') => ({ email, payment_status, location, session_label, first_name: 'Singer', last_name: 'Test' });
describe('Fall showcase draft', () => {
  it('targets confirmed Fall members in their own location only', () => {
    expect(showcaseAudience([row('yes@example.com'), row('unpaid@example.com','unpaid'), row('free@example.com','free'), row('new@example.com','paid','Montreal','winter-spring-2027'), row('other@example.com','paid','Hudson'), row('gone@example.com','withdrawn'), {...row('removed@example.com'), removed_at:'2026-12-20'}], [], 'Montreal').map(r => r.email).sort()).toEqual(['free@example.com','yes@example.com']);
  });
  it('honours opt-outs and deduplicates normalized email addresses', () => {
    expect(showcaseAudience([row('no@example.com'), row('session@example.com'), row(' YES@example.com '),row('yes@EXAMPLE.com')], [{ email:'no@example.com',crm_tags:['no-email'] },{email:'session@example.com',crm_tags:['no-email-fall-2026']}], 'Montreal').map(r => r.email)).toEqual(['yes@example.com']);
  });
  it('includes confirmed cash members but not guest-list unpaid members', () => {
    expect(showcaseAudience([row('cash@example.com','unpaid'),row('guest@example.com','unpaid')], [{email:'cash@example.com',crm_tags:['no-payment-emails']},{email:'guest@example.com',crm_tags:['no-payment-emails','guest-list']}], 'Montreal').map(r => r.email)).toEqual(['cash@example.com']);
  });
  it.each(SHOWCASE_LOCATIONS)('%s uses only its own showcase playlist and registration links', location => {
    const {html} = renderShowcaseCampaign(location);
    expect(html).toContain(SHOWCASE_PLAYLISTS[location]);
    for (const other of SHOWCASE_LOCATIONS.filter(l => l !== location)) expect(html).not.toContain(SHOWCASE_PLAYLISTS[other]);
    expect(html).toContain('https://clubchoir.ca/register');
    expect(html).toContain('https://clubchoir.ca/fr/register');
    expect(html).toContain('You should be very proud');
    expect(html).toContain('Registration is already open');
  });
});
