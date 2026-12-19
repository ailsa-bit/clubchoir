import { SESSION_LABEL, SESSION_LINES } from '../_shared/session-emails.ts';

export const EARLY_CAMPAIGNS = {
  'early-welcome-montreal': 'Montreal',
  'early-welcome-hudson': 'Hudson',
  'early-welcome-saint-hubert': 'Saint-Hubert',
  'early-welcome-pointe-claire': 'Pointe-Claire',
  'early-credit-rachel': 'Pointe-Claire',
} as const;
export const EARLY_KEYS = Object.fromEntries(Object.keys(EARLY_CAMPAIGNS).map(key => [key, `winter-spring-2027-${key}-v1`])) as Record<keyof typeof EARLY_CAMPAIGNS, string>;
export function earlyLocation(segment: string): string | undefined { return EARLY_CAMPAIGNS[segment]; }
const emailKey = (email: string) => String(email || '').trim().toLowerCase();
export const RACHEL_EMAIL = 'rachelsantini09@gmail.com';
interface Registration { email: string; first_name: string; last_name: string; location: string; session_label: string; payment_status: string }
interface Member { email: string; crm_tags?: string[]; archived_at?: string | null }
export function earlyRecipients(registrations: Registration[], members: Member[], location: string) {
  const current = registrations.filter(r => r.session_label === SESSION_LABEL);
  const paid = new Set(current.filter(r => ['paid', 'free'].includes(r.payment_status)).map(r => emailKey(r.email)));
  const excluded = new Set(members.filter(m => m.archived_at || (m.crm_tags || []).some(t => ['no-email', 'no-payment-emails'].includes(t))).map(m => emailKey(m.email)));
  const unique = new Map<string, Registration>();
  for (const r of current) {
    const email = emailKey(r.email);
    if (r.location !== location || r.payment_status !== 'unpaid' || paid.has(email) || excluded.has(email) || email === RACHEL_EMAIL || !email.includes('@') || unique.has(email)) continue;
    unique.set(email, { ...r, email });
  }
  return [...unique.values()];
}
export function creditRecipients(registrations: Registration[]) {
  const r = registrations.find(r => r.session_label === SESSION_LABEL && r.location === 'Pointe-Claire' && emailKey(r.email) === RACHEL_EMAIL);
  return r ? [{ ...r, email: RACHEL_EMAIL }] : [];
}
export function renderCreditWelcome() {
  const contact = '<a href="mailto:ailsa@clubchoir.ca">ailsa@clubchoir.ca</a>';
  const loc = SESSION_LINES['Pointe-Claire'];
  return {
    subject: '🎶 Rachel, your full session credit — Winter/Spring 2027 / Votre crédit complet',
    html: `<div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:24px;line-height:1.65;color:#222;background:#fff">
<section lang="en"><h2>Welcome back, Rachel!</h2>
<p>I’m so glad to welcome you back for Winter/Spring 2027 in Pointe-Claire! We’re applying your full credit to this session, so there is nothing for you to pay.</p>
<p><strong>Your session:</strong> ${esc(loc.en)}. A 14-week session, 7:00 to 8:30 PM.</p>
<p>Please send me an email directly at ${contact} to let me know you’ll be joining us, so I can secure your spot for the new session.</p>
<p>If you have any questions, please email me — I’d love to hear from you. We’re looking forward to singing with you again!</p>
<p>Tra-la-la,<br>Ailsa</p></section>
<hr style="border:0;border-top:1px solid #ddd;margin:28px 0">
<section lang="fr"><h2>Bon retour, Rachel !</h2>
<p>Je suis ravie de vous retrouver pour la session hiver/printemps 2027 à Pointe-Claire ! Nous appliquons votre crédit complet à cette session : vous n’avez donc rien à payer.</p>
<p><strong>Votre session :</strong> ${esc(loc.fr)}. Une session de 14 semaines, de 19 h à 20 h 30.</p>
<p>Veuillez m’envoyer un courriel directement à ${contact} pour me confirmer que vous serez des nôtres, afin que je puisse réserver votre place pour la nouvelle session.</p>
<p>Si vous avez des questions, écrivez-moi — cela me ferait plaisir d’avoir de vos nouvelles. Nous avons hâte de chanter à nouveau avec vous !</p>
<p>Tra-la-la,<br>Ailsa</p></section><p><a href="https://clubchoir.ca">clubchoir.ca</a></p></div>`,
  };
}
const esc = (s: string) => String(s || '').replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]!));
export function renderEarlyWelcome(r: { first_name: string; location: string }) {
  const loc = SESSION_LINES[r.location];
  if (!loc) throw new Error('A valid choir location is required');
  const name = esc(r.first_name || 'there');
  const contact = '<a href="mailto:ailsa@clubchoir.ca">ailsa@clubchoir.ca</a>';
  const p = (text: string) => `<p style="margin:0 0 16px;line-height:1.65;color:#222;">${text}</p>`;
  const en = `<section lang="en"><h2 style="color:#222">Welcome to Winter/Spring 2027 in ${esc(r.location)}!</h2>` +
    p(`Hello ${name},`) +
    p(`I'm so glad you’re thinking of singing with us! You’re receiving this email because you added your name to our early-registration list for the Winter/Spring 2027 session in ${esc(r.location)}. You’re the first to receive the details of our new session, before we share them with the wider Club Choir community.`) +
    p(`<strong>Your session:</strong> ${esc(loc.en)}. A 14-week session, 7:00 to 8:30 PM.`) +
    p(`To complete your registration, please send your <strong>$280 membership fee by e-transfer</strong> using these instructions:`) +
    p(`<strong>Send to:</strong> ${contact}<br><strong>Amount:</strong> $280.00 CAD<br><strong>Security question:</strong> What is the choir name?<br><strong>Answer:</strong> clubchoir (one word, all lowercase)`) +
    p(`As soon as we receive your payment, we’ll send you a confirmation and secure your spot for the new session.`) +
    p(`If you have any questions, please email me directly at ${contact}. If you’ve decided not to join us, please let me know so we can remove you from our mailing list.`) +
    p(`We’ll be sending a general email to all our members in a week, and general registration will open at the beginning of January. For now, you have the first opportunity to complete your registration — we’d love to welcome you!`) +
    p('Tra-la-la,<br>Ailsa') + '</section>';
  const fr = `<section lang="fr"><h2 style="color:#222">Bienvenue à la session hiver/printemps 2027 à ${esc(loc.cityFr)} !</h2>` +
    p(`Bonjour ${name},`) +
    p(`Je suis ravie que vous envisagiez de chanter avec nous ! Vous recevez ce courriel parce que vous avez ajouté votre nom à notre liste d’inscription anticipée pour la session hiver/printemps 2027 à ${esc(loc.cityFr)}. Vous êtes les premiers à recevoir les détails de notre nouvelle session, avant que nous les partagions avec toute la communauté Club Choir.`) +
    p(`<strong>Votre session :</strong> ${esc(loc.fr)}. Une session de 14 semaines, de 19 h à 20 h 30.`) +
    p(`Pour compléter votre inscription, veuillez envoyer vos <strong>frais d’adhésion de 280 $ par virement Interac</strong> en suivant ces instructions :`) +
    p(`<strong>Envoyer à :</strong> ${contact}<br><strong>Montant :</strong> 280,00 $ CA<br><strong>Question de sécurité :</strong> Quel est le nom de la chorale ?<br><strong>Réponse :</strong> clubchoir (en un mot, tout en minuscules)`) +
    p(`Dès réception de votre paiement, nous vous enverrons une confirmation et réserverons votre place pour la nouvelle session.`) +
    p(`Si vous avez des questions, écrivez-moi directement à ${contact}. Si vous avez décidé de ne pas vous joindre à nous, faites-le-moi savoir afin que nous puissions vous retirer de notre liste d’envoi.`) +
    p(`Nous enverrons un courriel général à tous nos membres dans une semaine, et les inscriptions générales ouvriront au début de janvier. Pour l’instant, vous avez la première occasion de compléter votre inscription — nous serions ravis de vous accueillir !`) +
    p('Tra-la-la,<br>Ailsa') + '</section>';
  return { subject: `🎶 Your early invitation — ${r.location} (Winter/Spring 2027) / Votre invitation en primeur`, html: `<div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:24px;background:#fff">${en}<hr style="border:0;border-top:1px solid #ddd;margin:28px 0">${fr}<p><a href="https://clubchoir.ca">clubchoir.ca</a></p></div>` };
}
