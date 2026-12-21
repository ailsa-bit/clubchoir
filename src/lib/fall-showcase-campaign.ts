import { supabase } from '@/integrations/supabase/client';

export const SHOWCASE_LOCATIONS = ['Montreal', 'Hudson', 'Saint-Hubert', 'Pointe-Claire'] as const;
export type ShowcaseLocation = typeof SHOWCASE_LOCATIONS[number];
export const SHOWCASE_PLAYLISTS: Record<ShowcaseLocation, string> = {
  Montreal: 'https://www.youtube.com/playlist?list=PLDPr7K5MJ3jg',
  Hudson: 'https://www.youtube.com/playlist?list=PLEvsVN88ZheA',
  'Saint-Hubert': 'https://www.youtube.com/playlist?list=PLM-UFtmk2Vbw',
  'Pointe-Claire': 'https://www.youtube.com/playlist?list=PLQCXwmjkrGsY',
};
interface Registration {
  email: string; first_name: string; last_name: string; location: string;
  session_label: string; payment_status: string; removed_at?: string | null;
}
interface Contact { email: string; crm_tags?: string[] | null }
export function showcaseAudience(registrations: Registration[], contacts: Contact[], location: ShowcaseLocation) {
  const tags = new Map<string, Set<string>>();
  for (const contact of contacts) {
    const email = contact.email?.trim().toLowerCase();
    if (!email) continue;
    const combined = tags.get(email) || new Set<string>();
    for (const tag of contact.crm_tags || []) combined.add(tag);
    tags.set(email, combined);
  }
  const audience = new Map<string, Registration>();
  for (const row of registrations) {
    const email = row.email?.trim().toLowerCase();
    const flags = tags.get(email) || new Set<string>();
    if (row.session_label !== 'fall-2026' || row.location !== location || row.removed_at) continue;
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email === 'testmember@clubchoir.ca') continue;
    if (flags.has('no-email') || flags.has('no-email-fall-2026')) continue;
    const confirmed = ['paid', 'free'].includes(row.payment_status) || (row.payment_status === 'unpaid' && flags.has('no-payment-emails') && !flags.has('guest-list'));
    if (confirmed && !audience.has(email)) audience.set(email, { ...row, email });
  }
  return [...audience.values()].sort((a, b) => `${a.last_name} ${a.first_name}`.localeCompare(`${b.last_name} ${b.first_name}`));
}
export async function loadShowcaseAudiences() {
  const registrations: Registration[] = [];
  const contacts: Contact[] = [];
  for (;;) {
    const { data, error } = await supabase.from('session_registrations')
      .select('id,email,first_name,last_name,location,session_label,payment_status,removed_at')
      .eq('session_label', 'fall-2026').order('id').range(registrations.length, registrations.length + 499);
    if (error) throw error;
    if (!data.length) break;
    registrations.push(...data);
  }
  for (;;) {
    const { data, error } = await supabase.from('members').select('id,email,crm_tags')
      .order('id').range(contacts.length, contacts.length + 499);
    if (error) throw error;
    if (!data.length) break;
    contacts.push(...data);
  }
  return Object.fromEntries(SHOWCASE_LOCATIONS.map(location => [location, showcaseAudience(registrations, contacts, location)])) as Record<ShowcaseLocation, Registration[]>;
}
const escape = (s: string) => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
export function renderShowcaseCampaign(location: ShowcaseLocation, firstName = '') {
  const city = escape(location);
  const name = escape(firstName);
  const playlist = SHOWCASE_PLAYLISTS[location];
  const button = (url: string, text: string) => `<table role="presentation" cellspacing="0" cellpadding="0" style="margin:20px 0"><tr><td bgcolor="#db2777" style="border-radius:8px;padding:14px 22px"><a href="${url}" style="color:#ffffff;font-weight:bold;text-decoration:none">${text}</a></td></tr></table><p style="font-size:13px;overflow-wrap:anywhere"><a href="${url}">${url}</a></p>`;
  return {
    subject: `${location} — Your showcase video: congratulations! / Votre vidéo du spectacle : bravo !`,
    html: `<!doctype html><html><head><meta charset="utf-8"></head><body style="margin:0;background:#fff;font-family:Arial,sans-serif;color:#24324a"><table role="presentation" width="100%"><tr><td align="center"><table role="presentation" width="600" style="width:100%;max-width:600px"><tr><td style="padding:32px 24px;line-height:1.7;border-top:8px solid #cfe7f5"><h1 style="color:#db2777">Club Choir · ${city}</h1><section lang="en"><h2>Congratulations on your showcase!</h2><p>${name ? `Hi ${name},` : 'Hello everyone,'}</p><p>Congratulations to everyone who took part in our Fall 2026 showcase! You should be very proud of yourselves. Thank you for the energy, dedication and joy you brought to the stage, and for being part of such a wonderful session together.</p><p>Your ${city} showcase video is in your location’s playlist. Enjoy watching and reliving the night!</p>${button(playlist, 'Watch your showcase video')}<p>Registration is already open for Winter/Spring 2027. I would love to sing with you again — you can register here:</p>${button('https://clubchoir.ca/register', 'Register for Winter/Spring 2027')}<p>Tra-la-la,<br>Ailsa</p></section><hr style="border:0;border-top:1px solid #dbe1e8;margin:32px 0"><section lang="fr"><h2>Bravo pour votre spectacle !</h2><p>${name ? `Bonjour ${name},` : 'Bonjour à tout le monde,'}</p><p>Félicitations à toutes les personnes qui ont participé à notre spectacle de l’automne 2026 ! Vous pouvez être très fiers de vous. Merci pour l’énergie, le dévouement et la joie que vous avez apportés sur scène, et pour cette magnifique session passée ensemble.</p><p>La vidéo de votre spectacle de ${city} se trouve dans la liste de vidéos de votre lieu. Bon visionnement — profitez-en pour revivre cette belle soirée !</p>${button(playlist, 'Voir la vidéo de votre spectacle')}<p>Les inscriptions pour la session hiver/printemps 2027 sont déjà ouvertes. J’aimerais beaucoup chanter à nouveau avec vous — vous pouvez vous inscrire ici :</p>${button('https://clubchoir.ca/fr/register', 'S’inscrire pour l’hiver/printemps 2027')}<p>Tra-la-la,<br>Ailsa</p></section></td></tr></table></td></tr></table></body></html>`,
  };
}
